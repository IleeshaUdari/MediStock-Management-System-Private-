from datetime import datetime, time, timedelta, timezone
from decimal import Decimal
from zoneinfo import ZoneInfo

from sqlalchemy import case, distinct, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.medicine_model import Medicine
from app.models.order_model import Order, OrderStatus
from app.models.payment_model import Payment
from app.models.pharmacy_medicine_model import PharmacyMedicine
from app.models.prescription_model import Prescription
from app.models.role_model import Role
from app.models.user_model import User


class DashboardRepository:

    LOCAL_TIMEZONE = ZoneInfo("Asia/Colombo")

    @classmethod
    def _get_date_boundaries(cls) -> dict[str, datetime]:
        now = datetime.now(cls.LOCAL_TIMEZONE)

        today_start = datetime.combine(now.date(),time.min,tzinfo=cls.LOCAL_TIMEZONE)

        tomorrow_start = today_start + timedelta(days=1)

        week_start = today_start - timedelta(days=now.weekday())

        month_start = today_start.replace(day=1)

        if month_start.month == 1:
            previous_month_start = month_start.replace(year=month_start.year - 1,month=12)
        else:
            previous_month_start = month_start.replace(month=month_start.month - 1)

        return {
            "today_start": today_start.astimezone(timezone.utc),
            "tomorrow_start": tomorrow_start.astimezone(timezone.utc),
            "week_start": week_start.astimezone(timezone.utc),
            "month_start": month_start.astimezone(timezone.utc),
            "previous_day_start": (today_start - timedelta(days=1)).astimezone(timezone.utc),
            "previous_week_start": (week_start - timedelta(days=7)).astimezone(timezone.utc),
            "previous_month_start": previous_month_start.astimezone(timezone.utc)
        }

    @staticmethod
    def _calculate_percentage_change(
        current: Decimal | int | None,
        previous: Decimal | int | None,
    ) -> Decimal | None:

        current_value = Decimal(str(current or 0))
        previous_value = Decimal(str(previous or 0))

        if previous_value == 0:
            if current_value == 0:
                return Decimal("0.00")
            return None

        return ((current_value - previous_value) / previous_value * Decimal("100")).quantize(Decimal("0.01"))

    @staticmethod
    async def get_sales_statistics(
        pharmacy_id: int,
        session: AsyncSession,
    ) -> dict:

        boundaries = DashboardRepository._get_date_boundaries()

        today_start = boundaries["today_start"]
        tomorrow_start = boundaries["tomorrow_start"]
        week_start = boundaries["week_start"]
        month_start = boundaries["month_start"]

        query = (
            select(
                func.coalesce(
                    func.sum(
                        case(
                            (
                                Payment.paid_at >= today_start,
                                Payment.amount,
                            ),
                            else_=Decimal("0.00"),
                        )
                    ),
                    Decimal("0.00"),
                ).label("today_sales"),
                func.coalesce(
                    func.sum(
                        case(
                            (
                                Payment.paid_at >= week_start,
                                Payment.amount,
                            ),
                            else_=Decimal("0.00"),
                        )
                    ),
                    Decimal("0.00"),
                ).label("weekly_sales"),
                func.coalesce(
                    func.sum(
                        case(
                            (
                                Payment.paid_at >= month_start,
                                Payment.amount,
                            ),
                            else_=Decimal("0.00"),
                        )
                    ),
                    Decimal("0.00"),
                ).label("monthly_sales"),
                func.count(
                    distinct(
                        case(
                            (
                                Payment.paid_at >= today_start,
                                Payment.id,
                            )
                        )
                    )
                ).label("today_transactions"),
                func.count(
                    distinct(Payment.id)
                ).label("total_transactions"),
            )
            .join(
                Order,
                Order.id == Payment.order_id,
            )
            .where(
                Order.pharmacy_id == pharmacy_id,
                Payment.status == "paid",
                Payment.paid_at.is_not(None),
                Payment.paid_at < tomorrow_start,
            )
        )

        result = await session.execute(query)
        row = result.one()

        return {
            "today_sales": row.today_sales or Decimal("0.00"),
            "weekly_sales": row.weekly_sales or Decimal("0.00"),
            "monthly_sales": row.monthly_sales or Decimal("0.00"),
            "today_transactions": row.today_transactions or 0,
            "total_transactions": row.total_transactions or 0,
        }

    @staticmethod
    async def get_sales_chart_data(
        pharmacy_id: int,
        session: AsyncSession,
        timeframe: str = "today",
    ) -> list[dict]:

        boundaries = DashboardRepository._get_date_boundaries()

        today_start = boundaries["today_start"]
        tomorrow_start = boundaries["tomorrow_start"]
        week_start = boundaries["week_start"]
        month_start = boundaries["month_start"]

        if timeframe == "week":
            start_date = week_start
            end_date = tomorrow_start
            group_expression = func.date_trunc(
                "day",
                Payment.paid_at,
            )
        elif timeframe == "month":
            start_date = month_start
            end_date = tomorrow_start
            group_expression = func.date_trunc(
                "day",
                Payment.paid_at,
            )
        else:
            start_date = today_start
            end_date = tomorrow_start
            group_expression = func.date_trunc(
                "hour",
                Payment.paid_at,
            )

        query = (
            select(
                group_expression.label("time"),
                func.coalesce(
                    func.sum(Payment.amount),
                    Decimal("0.00"),
                ).label("amount"),
            )
            .join(
                Order,
                Order.id == Payment.order_id,
            )
            .where(
                Order.pharmacy_id == pharmacy_id,
                Payment.status == "paid",
                Payment.paid_at.is_not(None),
                Payment.paid_at >= start_date,
                Payment.paid_at < end_date,
            )
            .group_by(
                group_expression,
            )
            .order_by(
                group_expression.asc(),
            )
        )

        result = await session.execute(query)

        return [
            {
                "time": row.time.strftime(
                    "%Y-%m-%d %H:%M"
                    if timeframe == "today"
                    else "%Y-%m-%d"
                ),
                "amount": row.amount or Decimal("0.00"),
            }
            for row in result.all()
        ]

    @staticmethod
    async def get_inventory_statistics(
        pharmacy_id: int,
        session: AsyncSession,
    ) -> dict:

        query = (
            select(
                func.count(
                    PharmacyMedicine.id
                ).label("total_inventory_items"),
                func.count(
                    distinct(PharmacyMedicine.medicine_id)
                ).label("total_medicines"),
                func.count(
                    distinct(
                        case(
                            (
                                PharmacyMedicine.is_available.is_(True)
                                & Medicine.is_active.is_(True),
                                PharmacyMedicine.medicine_id,
                            )
                        )
                    )
                ).label("active_products"),
                func.coalesce(
                    func.sum(PharmacyMedicine.stock_quantity),
                    0,
                ).label("available_stock"),
                func.count(
                    distinct(
                        case(
                            (
                                PharmacyMedicine.stock_quantity
                                <= PharmacyMedicine.reorder_level,
                                PharmacyMedicine.medicine_id,
                            )
                        )
                    )
                ).label("low_stock_medicines"),
                func.count(
                    distinct(
                        case(
                            (
                                PharmacyMedicine.stock_quantity <= 0,
                                PharmacyMedicine.medicine_id,
                            )
                        )
                    )
                ).label("out_of_stock_medicines"),
            )
            .join(
                Medicine,
                Medicine.id == PharmacyMedicine.medicine_id,
            )
            .where(
                PharmacyMedicine.pharmacy_id == pharmacy_id,
            )
        )

        result = await session.execute(query)
        row = result.one()

        return {
            "total_inventory_items": row.total_inventory_items or 0,
            "total_medicines": row.total_medicines or 0,
            "active_products": row.active_products or 0,
            "available_stock": row.available_stock or 0,
            "low_stock_medicines": row.low_stock_medicines or 0,
            "out_of_stock_medicines": row.out_of_stock_medicines or 0,
        }

    @staticmethod
    async def get_medicine_count_change(
        pharmacy_id: int,
        session: AsyncSession,
    ) -> Decimal | None:

        boundaries = DashboardRepository._get_date_boundaries()

        month_start = boundaries["month_start"]
        previous_month_start = boundaries["previous_month_start"]

        current_query = (
            select(
                func.count(
                    distinct(PharmacyMedicine.medicine_id)
                )
            )
            .join(
                Medicine,
                Medicine.id == PharmacyMedicine.medicine_id,
            )
            .where(
                PharmacyMedicine.pharmacy_id == pharmacy_id,
                Medicine.created_at >= month_start,
            )
        )

        previous_query = (
            select(
                func.count(
                    distinct(PharmacyMedicine.medicine_id)
                )
            )
            .join(
                Medicine,
                Medicine.id == PharmacyMedicine.medicine_id,
            )
            .where(
                PharmacyMedicine.pharmacy_id == pharmacy_id,
                Medicine.created_at >= previous_month_start,
                Medicine.created_at < month_start,
            )
        )

        current_result = await session.execute(current_query)
        previous_result = await session.execute(previous_query)

        current_count = current_result.scalar_one() or 0
        previous_count = previous_result.scalar_one() or 0

        return DashboardRepository._calculate_percentage_change(
            current_count,
            previous_count,
        )

    @staticmethod
    async def get_sales_change_percentage(
        pharmacy_id: int,
        session: AsyncSession,
    ) -> Decimal | None:

        boundaries = DashboardRepository._get_date_boundaries()

        today_start = boundaries["today_start"]
        tomorrow_start = boundaries["tomorrow_start"]
        previous_day_start = boundaries["previous_day_start"]

        query = (
            select(
                func.coalesce(
                    func.sum(
                        case(
                            (
                                Payment.paid_at >= today_start,
                                Payment.amount,
                            ),
                            else_=Decimal("0.00"),
                        )
                    ),
                    Decimal("0.00"),
                ).label("today_sales"),
                func.coalesce(
                    func.sum(
                        case(
                            (
                                Payment.paid_at >= previous_day_start,
                                Payment.amount,
                            ),
                            else_=Decimal("0.00"),
                        )
                    ),
                    Decimal("0.00"),
                ).label("previous_sales"),
            )
            .join(
                Order,
                Order.id == Payment.order_id,
            )
            .where(
                Order.pharmacy_id == pharmacy_id,
                Payment.status == "paid",
                Payment.paid_at.is_not(None),
                Payment.paid_at < tomorrow_start,
                Payment.paid_at >= previous_day_start,
            )
        )

        result = await session.execute(query)
        row = result.one()

        return DashboardRepository._calculate_percentage_change(
            row.today_sales,
            row.previous_sales,
        )

    @staticmethod
    async def get_order_statistics(
        pharmacy_id: int,
        session: AsyncSession,
    ) -> dict:

        boundaries = DashboardRepository._get_date_boundaries()

        today_start = boundaries["today_start"]
        tomorrow_start = boundaries["tomorrow_start"]

        pending_statuses = (
            OrderStatus.PENDING_PAYMENT,
            OrderStatus.CONFIRMED,
            OrderStatus.PROCESSING,
            OrderStatus.READY_FOR_PICKUP,
            OrderStatus.OUT_FOR_DELIVERY,
        )

        query = (
            select(
                func.count(
                    case(
                        (
                            (Order.created_at >= today_start)
                            & (Order.created_at < tomorrow_start),
                            Order.id,
                        )
                    )
                ).label("today_orders"),
                func.count(
                    case(
                        (
                            Order.status.in_(pending_statuses),
                            Order.id,
                        )
                    )
                ).label("pending_orders"),
                func.count(
                    case(
                        (
                            Order.status == OrderStatus.COMPLETED,
                            Order.id,
                        )
                    )
                ).label("completed_orders"),
                func.count(
                    case(
                        (
                            Order.status == OrderStatus.CANCELLED,
                            Order.id,
                        )
                    )
                ).label("cancelled_orders"),
            )
            .where(
                Order.pharmacy_id == pharmacy_id,
            )
        )

        result = await session.execute(query)
        row = result.one()

        return {
            "today_orders": row.today_orders or 0,
            "pending_orders": row.pending_orders or 0,
            "completed_orders": row.completed_orders or 0,
            "cancelled_orders": row.cancelled_orders or 0,
        }

    @staticmethod
    async def get_order_status_counts(
        pharmacy_id: int,
        session: AsyncSession,
    ) -> list[dict]:

        query = (
            select(
                Order.status.label("status"),
                func.count(Order.id).label("count"),
            )
            .where(
                Order.pharmacy_id == pharmacy_id,
            )
            .group_by(
                Order.status,
            )
            .order_by(
                Order.status,
            )
        )

        result = await session.execute(query)

        return [
            {
                "status": (
                    row.status.value
                    if hasattr(row.status, "value")
                    else str(row.status)
                ),
                "count": row.count,
            }
            for row in result.all()
        ]

    @staticmethod
    async def get_prescription_statistics(
        pharmacy_id: int,
        session: AsyncSession,
    ) -> dict:

        query = (
            select(
                func.count(
                    Prescription.id
                ).label("total_prescriptions"),
                func.count(
                    case(
                        (
                            Prescription.status == "pending_review",
                            Prescription.id,
                        )
                    )
                ).label("pending_prescriptions"),
                func.count(
                    case(
                        (
                            Prescription.status == "approved",
                            Prescription.id,
                        )
                    )
                ).label("completed_prescriptions"),
                func.count(
                    case(
                        (
                            Prescription.status == "rejected",
                            Prescription.id,
                        )
                    )
                ).label("rejected_prescriptions"),
                func.count(
                    case(
                        (
                            Prescription.status == "cancelled",
                            Prescription.id,
                        )
                    )
                ).label("cancelled_prescriptions"),
            )
            .where(
                Prescription.pharmacy_id == pharmacy_id,
            )
        )

        result = await session.execute(query)
        row = result.one()

        return {
            "total_prescriptions": row.total_prescriptions or 0,
            "pending_prescriptions": row.pending_prescriptions or 0,
            "completed_prescriptions": row.completed_prescriptions or 0,
            "rejected_prescriptions": row.rejected_prescriptions or 0,
            "cancelled_prescriptions": row.cancelled_prescriptions or 0,
        }

    @staticmethod
    async def get_prescription_status_counts(
        pharmacy_id: int,
        session: AsyncSession,
    ) -> list[dict]:

        query = (
            select(
                Prescription.status.label("status"),
                func.count(Prescription.id).label("count"),
            )
            .where(
                Prescription.pharmacy_id == pharmacy_id,
            )
            .group_by(
                Prescription.status,
            )
            .order_by(
                Prescription.status,
            )
        )

        result = await session.execute(query)

        return [
            {
                "status": row.status,
                "count": row.count,
            }
            for row in result.all()
        ]

    @staticmethod
    async def get_recent_orders(
        pharmacy_id: int,
        session: AsyncSession,
        limit: int = 5,
    ) -> list[dict]:

        limit = max(min(limit, 20), 1)

        customer_name = func.concat(
            User.first_name,
            " ",
            User.last_name,
        )

        query = (
            select(
                Order.order_number.label("order_id"),
                customer_name.label("customer_patient"),
                Role.name.label("customer_type"),
                Order.created_at.label("order_date"),
                Order.total_amount.label("order_amount"),
                Order.status.label("order_status"),
            )
            .join(
                User,
                User.id == Order.customer_id,
            )
            .join(
                Role,
                Role.id == User.role_id,
            )
            .where(
                Order.pharmacy_id == pharmacy_id,
            )
            .order_by(
                Order.created_at.desc(),
            )
            .limit(limit)
        )

        result = await session.execute(query)

        return [
            {
                "order_id": row.order_id,
                "customer_patient": row.customer_patient,
                "customer_type": row.customer_type,
                "order_date": row.order_date,
                "order_amount": row.order_amount or Decimal("0.00"),
                "order_status": (
                    row.order_status.value
                    if hasattr(row.order_status, "value")
                    else str(row.order_status)
                ),
            }
            for row in result.all()
        ]

    @staticmethod
    async def get_low_stock_medicines(
        pharmacy_id: int,
        session: AsyncSession,
        limit: int = 10,
    ) -> list[dict]:

        limit = max(min(limit, 50), 1)

        query = (
            select(
                Medicine.id.label("medicine_id"),
                Medicine.name.label("medicine_name"),
                func.sum(
                    PharmacyMedicine.stock_quantity
                ).label("available_quantity"),
                func.max(
                    PharmacyMedicine.reorder_level
                ).label("minimum_quantity"),
            )
            .join(
                PharmacyMedicine,
                PharmacyMedicine.medicine_id == Medicine.id,
            )
            .where(
                PharmacyMedicine.pharmacy_id == pharmacy_id,
                PharmacyMedicine.stock_quantity
                <= PharmacyMedicine.reorder_level,
            )
            .group_by(
                Medicine.id,
                Medicine.name,
            )
            .order_by(
                func.sum(
                    PharmacyMedicine.stock_quantity
                ).asc(),
            )
            .limit(limit)
        )

        result = await session.execute(query)

        low_stock_medicines = []

        for row in result.all():
            quantity = row.available_quantity or 0
            minimum_quantity = row.minimum_quantity

            stock_status = (
                "out_of_stock"
                if quantity <= 0
                else "low_stock"
            )

            can_reorder = quantity <= (
                minimum_quantity
                if minimum_quantity is not None
                else 0
            )

            low_stock_medicines.append(
                {
                    "medicine_id": row.medicine_id,
                    "medicine_name": row.medicine_name,
                    "available_quantity": quantity,
                    "minimum_quantity": minimum_quantity,
                    "stock_status": stock_status,
                    "can_reorder": can_reorder,
                }
            )

        return low_stock_medicines

    @classmethod
    async def get_dashboard_data(
        cls,
        pharmacy_id: int,
        session: AsyncSession,
        timeframe: str = "today",
        recent_orders_limit: int = 5,
        low_stock_limit: int = 10,
    ) -> dict:

        sales_statistics = await cls.get_sales_statistics(
            pharmacy_id,
            session,
        )

        chart_data = await cls.get_sales_chart_data(
            pharmacy_id,
            session,
            timeframe,
        )

        inventory_statistics = await cls.get_inventory_statistics(
            pharmacy_id,
            session,
        )

        medicine_change_percentage = (
            await cls.get_medicine_count_change(
                pharmacy_id,
                session,
            )
        )

        sales_change_percentage = (
            await cls.get_sales_change_percentage(
                pharmacy_id,
                session,
            )
        )

        order_statistics = await cls.get_order_statistics(
            pharmacy_id,
            session,
        )

        order_status_counts = await cls.get_order_status_counts(
            pharmacy_id,
            session,
        )

        prescription_statistics = (
            await cls.get_prescription_statistics(
                pharmacy_id,
                session,
            )
        )

        prescription_status_counts = (
            await cls.get_prescription_status_counts(
                pharmacy_id,
                session,
            )
        )

        recent_orders = await cls.get_recent_orders(
            pharmacy_id,
            session,
            recent_orders_limit,
        )

        low_stock = await cls.get_low_stock_medicines(
            pharmacy_id,
            session,
            low_stock_limit,
        )

        return {
            "statistics": {
                "total_medicines": inventory_statistics[
                    "total_medicines"
                ],
                "medicines_change_percentage": (
                    medicine_change_percentage
                ),
                "today_sales": sales_statistics[
                    "today_sales"
                ],
                "sales_change_percentage": (
                    sales_change_percentage
                ),
                "pending_orders": order_statistics[
                    "pending_orders"
                ],
                "pending_prescriptions": (
                    prescription_statistics[
                        "pending_prescriptions"
                    ]
                ),
                "low_stock_items": inventory_statistics[
                    "low_stock_medicines"
                ],
            },
            "sales_summary": {
                "timeframe": timeframe,
                "today_sales": sales_statistics[
                    "today_sales"
                ],
                "weekly_sales": sales_statistics[
                    "weekly_sales"
                ],
                "monthly_sales": sales_statistics[
                    "monthly_sales"
                ],
                "today_transactions": sales_statistics[
                    "today_transactions"
                ],
                "total_transactions": sales_statistics[
                    "total_transactions"
                ],
                "chart_data": chart_data,
            },
            "inventory_summary": inventory_statistics,
            "order_summary": {
                "today_orders": order_statistics[
                    "today_orders"
                ],
                "pending_orders": order_statistics[
                    "pending_orders"
                ],
                "completed_orders": order_statistics[
                    "completed_orders"
                ],
                "cancelled_orders": order_statistics[
                    "cancelled_orders"
                ],
                "status_counts": order_status_counts,
            },
            "prescription_summary": {
                **prescription_statistics,
                "status_counts": prescription_status_counts,
            },
            "recent_orders": recent_orders,
            "low_stock": low_stock,
        }
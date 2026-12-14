from datetime import datetime
from decimal import Decimal
from enum import StrEnum

from pydantic import BaseModel, ConfigDict, Field


class BaseSchema(BaseModel):
    model_config = ConfigDict(from_attributes=True,populate_by_name=True,str_strip_whitespace=True)


class SalesTimeFrame(StrEnum):
    TODAY = "today"
    WEEK = "week"
    MONTH = "month"


class SalesDataPointSchema(BaseSchema):
    time: str = Field(description="Formatted time or period label for the sales chart.")
    amount: Decimal = Field(default=Decimal("0.00"),ge=Decimal("0.00"),description="Aggregated sales amount for the specified time or period.",)


class SalesSummarySchema(BaseSchema):
    timeframe: SalesTimeFrame = Field(default=SalesTimeFrame.TODAY,description="Currently selected sales overview timeframe.",)
    today_sales: Decimal = Field(default=Decimal("0.00"),ge=Decimal("0.00"),description="Total sales amount for today.",)
    weekly_sales: Decimal = Field(default=Decimal("0.00"),ge=Decimal("0.00"),description="Total sales amount for the current week.",)
    monthly_sales: Decimal = Field(default=Decimal("0.00"),ge=Decimal("0.00"),description="Total sales amount for the current month.",)
    today_transactions: int = Field(default=0,ge=0,description="Number of completed sales transactions for today.")
    total_transactions: int = Field(default=0,ge=0,description="Number of sales transactions for the selected timeframe.")
    chart_data: list[SalesDataPointSchema] = Field(default_factory=list,description="Sales time-series data for the selected timeframe.")


class DashboardStatisticsSchema(BaseSchema):
    total_medicines: int = Field(default=0,ge=0,description="Total number of medicines available in the pharmacy.",)
    medicines_change_percentage: Decimal | None = Field(default=None,description="Percentage change in medicine count.",)
    today_sales: Decimal = Field(default=Decimal("0.00"),ge=Decimal("0.00"),description="Total sales amount for today.",)
    sales_change_percentage: Decimal | None = Field(default=None,description="Percentage change in today's sales.")
    pending_orders: int = Field(default=0,ge=0,description="Number of currently pending orders.")
    pending_prescriptions: int = Field(default=0,ge=0,description="Number of currently pending prescriptions.",)
    low_stock_items: int = Field(default=0,ge=0,description="Number of medicines requiring stock attention.",)


class InventorySummarySchema(BaseSchema):
    total_inventory_items: int = Field(default=0,ge=0,description="Total number of inventory items.",)
    total_medicines: int = Field(default=0,ge=0,description="Total number of medicines represented in inventory.",)
    active_products: int = Field(default=0,ge=0,description="Number of active pharmacy products.",)
    available_stock: int = Field(default=0,ge=0,description="Total quantity of currently available stock units.")
    low_stock_medicines: int = Field(default=0,ge=0,description="Number of medicines at or below minimum stock threshold.")
    out_of_stock_medicines: int = Field(default=0,ge=0,description="Number of medicines with zero available stock.",)


class OrderStatusCountSchema(BaseSchema):
    status: str = Field(description="Order status identifier.")
    count: int = Field(default=0,ge=0,description="Number of orders with the specified status.")


class OrderSummarySchema(BaseSchema):
    today_orders: int = Field(default=0,ge=0,description="Number of orders created today.")
    pending_orders: int = Field(default=0,ge=0,description="Number of currently pending orders.")
    completed_orders: int = Field(default=0,ge=0,description="Number of completed orders.")
    cancelled_orders: int = Field(default=0,ge=0,description="Number of cancelled orders.",)
    status_counts: list[OrderStatusCountSchema] = Field(default_factory=list,description="Order counts grouped by order status.")


class PrescriptionStatusCountSchema(BaseSchema):
    status: str = Field(description="Prescription status identifier.")
    count: int = Field(default=0,ge=0,description="Number of prescriptions with the specified status.")


class PrescriptionSummarySchema(BaseSchema):
    total_prescriptions: int = Field(default=0,ge=0,description="Total number of prescriptions.")
    pending_prescriptions: int = Field(default=0,ge=0,description="Number of pending prescriptions.",)
    completed_prescriptions: int = Field(default=0,ge=0,description="Number of completed prescriptions.",)
    rejected_prescriptions: int = Field(default=0,ge=0,description="Number of rejected prescriptions.",)
    cancelled_prescriptions: int = Field(default=0,ge=0,description="Number of cancelled prescriptions.")
    status_counts: list[PrescriptionStatusCountSchema] = Field(default_factory=list,description="Prescription counts grouped by prescription status.")


class RecentOrderSchema(BaseSchema):
    order_id: str = Field(description="Frontend-facing order reference.")
    customer_patient: str | None = Field(default=None,description="Customer or patient reference permitted to be displayed.")
    customer_type: str | None = Field(default=None,description="Customer or order source type.")
    order_date: datetime = Field(description="Date and time when the order was placed.")
    order_amount: Decimal = Field(default=Decimal("0.00"),ge=Decimal("0.00"),description="Total monetary amount of the order.")
    order_status: str = Field(description="Current order workflow status.")


class LowStockMedicineSchema(BaseSchema):
    medicine_id: int = Field(description="Medicine identifier.")
    medicine_name: str = Field(description="Display name of the medicine or product.")
    available_quantity: int = Field(default=0,ge=0,description="Current available stock quantity.")
    minimum_quantity: int | None = Field(default=None,ge=0,description="Configured minimum or reorder stock threshold.")
    stock_status: str = Field(description="Current stock classification.")
    can_reorder: bool = Field(default=True,description="Whether the medicine is currently eligible for reorder.")


class DashboardSummarySchema(BaseSchema):
    statistics: DashboardStatisticsSchema = Field(description="Top-level dashboard KPI statistics.")
    sales_summary: SalesSummarySchema = Field(description="Sales metrics and time-series sales information.")
    inventory_summary: InventorySummarySchema = Field(description="Inventory and stock-level statistics.")
    order_summary: OrderSummarySchema = Field(description="Order statistics and status breakdown.")
    prescription_summary: PrescriptionSummarySchema = Field(description="Prescription statistics and status breakdown.")
    recent_orders: list[RecentOrderSchema] = Field(default_factory=list,description="Recent orders displayed in the dashboard.",)
    low_stock: list[LowStockMedicineSchema] = Field(default_factory=list,description="Medicines requiring stock attention.")
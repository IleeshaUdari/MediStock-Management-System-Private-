from pathlib import Path
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer
from reportlab.lib.styles import getSampleStyleSheet
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.settings import settings
from app.models.order_model import Order
from app.repositories.order_repository import OrderRepository


def _invoice_dir() -> Path:
    path = Path(settings.UPLOAD_DIR) / settings.INVOICE_SUBDIR
    path.mkdir(parents=True, exist_ok=True)
    return path


def _render_pdf(order: Order, invoice_number: str, destination: Path) -> None:
    styles = getSampleStyleSheet()

    doc = SimpleDocTemplate(str(destination), pagesize=A4, topMargin=24 * mm, bottomMargin=18 * mm)
    story = []

    story.append(Paragraph("MediStock", styles["Title"]))
    story.append(Paragraph("Pharmacy Order Invoice", styles["Heading2"]))
    story.append(Spacer(1, 10))

    header_rows = [
        ["Invoice Number:", invoice_number, "Order Number:", order.order_number],
        ["Order Date:", order.created_at.strftime("%d %b %Y"), "Payment Method:",
         order.payment.payment_method if order.payment else "-"],
        ["Customer:", order.recipient_name or "-", "Phone:", order.recipient_phone or "-"],
        ["Delivery Address:",
         ", ".join(filter(None, [
             order.delivery_address_line1, order.delivery_address_line2,
             order.delivery_city, order.delivery_district,
         ])) or "-", "", ""],
    ]

    header_table = Table(header_rows, colWidths=[35 * mm, 55 * mm, 35 * mm, 45 * mm])
    header_table.setStyle(TableStyle([
        ("FONTSIZE", (0, 0), (-1, -1), 9),
        ("FONTNAME", (0, 0), (0, -1), "Helvetica-Bold"),
        ("FONTNAME", (2, 0), (2, -1), "Helvetica-Bold"),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
    ]))
    story.append(header_table)
    story.append(Spacer(1, 16))

    item_rows = [["#", "Medicine", "Unit Price", "Qty", "Subtotal"]]

    for index, item in enumerate(order.items, start=1):
        item_rows.append([
            str(index),
            item.medicine_name_snapshot,
            f"LKR {item.unit_price:,.2f}",
            str(item.quantity),
            f"LKR {item.subtotal:,.2f}",
        ])

    items_table = Table(item_rows, colWidths=[10 * mm, 80 * mm, 30 * mm, 15 * mm, 35 * mm])
    items_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#1e3a8a")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, -1), 9),
        ("GRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#d1d5db")),
        ("ALIGN", (2, 0), (-1, -1), "RIGHT"),
    ]))
    story.append(items_table)
    story.append(Spacer(1, 12))

    totals_rows = [
        ["Subtotal", f"LKR {order.subtotal:,.2f}"],
        ["Delivery Fee", f"LKR {order.delivery_fee:,.2f}"],
        ["Discount", f"- LKR {order.discount_amount:,.2f}"],
        ["Total", f"LKR {order.total_amount:,.2f}"],
    ]

    totals_table = Table(totals_rows, colWidths=[140 * mm, 30 * mm])
    totals_table.setStyle(TableStyle([
        ("FONTSIZE", (0, 0), (-1, -1), 9),
        ("ALIGN", (1, 0), (1, -1), "RIGHT"),
        ("FONTNAME", (0, -1), (-1, -1), "Helvetica-Bold"),
        ("LINEABOVE", (0, -1), (-1, -1), 0.6, colors.black),
    ]))
    story.append(totals_table)
    story.append(Spacer(1, 20))

    note = (
        "This order is pending pharmacy review. You will receive a confirmation email once "
        "it has been accepted."
        if order.status.value in ("pending", "pending_payment")
        else "Thank you for shopping with MediStock."
    )
    story.append(Paragraph(note, styles["Normal"]))

    doc.build(story)


class InvoiceService:

    @staticmethod
    async def generate_invoice(order: Order, session: AsyncSession):
        invoice_number = OrderRepository.generate_invoice_number()

        filename = f"{invoice_number}.pdf"
        destination = _invoice_dir() / filename

        _render_pdf(order, invoice_number, destination)

        file_url = f"{settings.UPLOAD_BASE_URL}/{settings.INVOICE_SUBDIR}/{filename}"

        return await OrderRepository.create_invoice(
            order_id=order.id,
            invoice_number=invoice_number,
            file_path=str(destination),
            file_url=file_url,
            session=session,
        )

"""Invoice generation utility"""
from datetime import datetime
from typing import Dict, List

def generate_invoice_html(order: Dict, user: Dict) -> str:
    """Generate HTML invoice for an order"""
    
    items_html = ""
    for item in order["items"]:
        items_html += f"""
        <tr>
            <td style="padding: 10px; border-bottom: 1px solid #eee;">{item['product_name']}</td>
            <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: center;">{item['quantity']}</td>
            <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">₹{item['price']:.2f}</td>
            <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">₹{(item['quantity'] * item['price']):.2f}</td>
        </tr>
        """
    
    created_at = datetime.fromisoformat(order["created_at"]) if isinstance(order["created_at"], str) else order["created_at"]
    
    html = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8">
        <title>Invoice - {order['id'][:8]}</title>
        <style>
            body {{ font-family: Arial, sans-serif; margin: 40px; }}
            .header {{ text-align: center; margin-bottom: 40px; }}
            .logo {{ color: #4A7DC8; font-size: 32px; font-weight: bold; }}
            .tagline {{ color: #666; font-size: 14px; }}
            .invoice-details {{ margin: 30px 0; }}
            .invoice-details table {{ width: 100%; }}
            .invoice-details td {{ padding: 5px; }}
            .items-table {{ width: 100%; border-collapse: collapse; margin: 30px 0; }}
            .items-table th {{ background: #4A7DC8; color: white; padding: 12px; text-align: left; }}
            .total-row {{ background: #f9f9f9; font-weight: bold; }}
            .footer {{ margin-top: 50px; text-align: center; color: #666; font-size: 12px; }}
        </style>
    </head>
    <body>
        <div class="header">
            <div class="logo">MEANJOY</div>
            <div class="tagline">The Real Taste of Happiness</div>
        </div>
        
        <h2>INVOICE</h2>
        
        <div class="invoice-details">
            <table>
                <tr>
                    <td><strong>Invoice No:</strong></td>
                    <td>INV-{order['id'][:8].upper()}</td>
                    <td><strong>Date:</strong></td>
                    <td>{created_at.strftime('%d %b, %Y')}</td>
                </tr>
                <tr>
                    <td><strong>Customer:</strong></td>
                    <td>{user['name']}</td>
                    <td><strong>Email:</strong></td>
                    <td>{user['email']}</td>
                </tr>
                <tr>
                    <td><strong>Phone:</strong></td>
                    <td>{user.get('phone', 'N/A')}</td>
                    <td><strong>Status:</strong></td>
                    <td style="text-transform: capitalize;">{order['status']}</td>
                </tr>
            </table>
        </div>
        
        <div>
            <strong>Delivery Address:</strong><br>
            {order['delivery_address']}
        </div>
        
        <table class="items-table">
            <thead>
                <tr>
                    <th>Product</th>
                    <th style="text-align: center;">Quantity</th>
                    <th style="text-align: right;">Price</th>
                    <th style="text-align: right;">Total</th>
                </tr>
            </thead>
            <tbody>
                {items_html}
                <tr class="total-row">
                    <td colspan="3" style="padding: 15px; text-align: right;">Subtotal:</td>
                    <td style="padding: 15px; text-align: right;">₹{order['total_amount']:.2f}</td>
                </tr>
                <tr class="total-row">
                    <td colspan="3" style="padding: 15px; text-align: right;">Delivery:</td>
                    <td style="padding: 15px; text-align: right;">FREE</td>
                </tr>
                <tr class="total-row" style="background: #4A7DC8; color: white;">
                    <td colspan="3" style="padding: 15px; text-align: right; font-size: 18px;">Grand Total:</td>
                    <td style="padding: 15px; text-align: right; font-size: 18px;">₹{order['total_amount']:.2f}</td>
                </tr>
            </tbody>
        </table>
        
        <div class="footer">
            <p>Thank you for choosing Meanjoy!</p>
            <p>For support, contact us at support@meanjoy.com</p>
            <p style="margin-top: 20px; font-size: 10px;">This is a computer-generated invoice and does not require a signature.</p>
        </div>
    </body>
    </html>
    """
    
    return html

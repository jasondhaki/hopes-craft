import { defineType } from 'sanity'

export default defineType({
  name: 'order',
  title: 'Order',
  type: 'document',
  fields: [
    { 
      name: 'orderNumber', 
      title: 'Order Number', 
      type: 'string',
      readOnly: true, // Generated automatically by our backend
    },
    { name: 'customerName', title: 'Customer Name', type: 'string' },
    { name: 'email', title: 'Email', type: 'string' },
    { name: 'phone', title: 'Phone', type: 'string' },
    { name: 'address', title: 'Shipping Address', type: 'text' },
    {
      name: 'items',
      title: 'Order Items',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            { name: 'product', title: 'Product', type: 'reference', to: [{ type: 'product' }] },
            { name: 'quantity', title: 'Quantity', type: 'number' },
            { name: 'price', title: 'Price at Purchase', type: 'number' }
          ],
          preview: {
            select: {
              title: 'product.name',
              subtitle: 'quantity'
            },
            prepare(selection) {
              const { title, subtitle } = selection;
              return {
                title: title || 'Unknown Product',
                subtitle: `Qty: ${subtitle}`
              }
            }
          }
        }
      ]
    },
    { name: 'totalPrice', title: 'Total Price', type: 'number' },
    { name: 'currency', title: 'Currency', type: 'string' },
    {
      name: 'status',
      title: 'Order Status',
      type: 'string',
      options: {
        list: [
          { title: 'Pending', value: 'pending' },
          { title: 'Processing', value: 'processing' },
          { title: 'Shipped', value: 'shipped' },
          { title: 'Delivered', value: 'delivered' },
          { title: 'Cancelled', value: 'cancelled' }
        ],
        layout: 'radio'
      },
      initialValue: 'pending'
    },
    {
      name: 'paymentMethod',
      title: 'Payment Method',
      type: 'string',
      readOnly: true,
      options: {
        list: [
          { title: 'Stripe', value: 'stripe' },
          { title: 'SSLCommerz', value: 'sslcommerz' },
          { title: 'Cash on Delivery', value: 'cod' }
        ]
      }
    },
    {
      name: 'paymentStatus',
      title: 'Payment Status',
      type: 'string',
      description: 'Set automatically once the gateway confirms the payment. "Needs review" means SSLCommerz flagged it as risky: check it in the SSLCommerz panel before shipping.',
      options: {
        list: [
          { title: 'Unpaid', value: 'unpaid' },
          { title: 'Paid', value: 'paid' },
          { title: 'Needs review', value: 'review' }
        ],
        layout: 'radio'
      }
    },
    { name: 'transactionId', title: 'Transaction ID', type: 'string', readOnly: true },
    { name: 'paidAt', title: 'Paid At', type: 'datetime', readOnly: true },
    { name: 'userId', title: 'Clerk User ID', type: 'string', readOnly: true },
    { name: 'createdAt', title: 'Created At', type: 'datetime' }
  ],
  preview: {
    select: { title: 'orderNumber', customer: 'customerName', payment: 'paymentStatus' },
    prepare: ({ title, customer, payment }) => ({ title, subtitle: `${customer} (${payment || 'payment unknown'})` })
  }
})

import { useState } from 'react'

const FAQ_ITEMS = [
  {
    question: 'How do I create a new order?',
    answer: 'Go to the Orders page and click the "New Order" button in the top right. Fill in the client name, style number, order quantity, delivery date, and select whether value addition is needed. You can also attach front and back images of the garment and link fabric rolls from your inventory.',
  },
  {
    question: 'How do I move an order to the next production stage?',
    answer: 'On the Orders page (Kanban board), each order card has a "Next" button. Click it to advance the order. You will be asked whether the transition is On Time, Early, or Late. For the QC to Shipped transition, you will also need to enter how many items passed, need rework, or are unusable.',
  },
  {
    question: 'What are the production stages?',
    answer: 'The stages are: Fabric Inspection → Cutting → Value Addition (if applicable) → Sewing → Packing → QC → Shipped. If value addition was not selected during order creation, that stage is automatically skipped.',
  },
  {
    question: 'How do I add fabric rolls to inventory?',
    answer: 'Go to the Inventory page and click "Add Fabric Roll". Enter the fabric type, GSM, width, colour, supplier, lot number, received quantity, and intended use. You can also add fabric rolls directly when creating an order if the fabric is not already in inventory.',
  },
  {
    question: 'What happens to inventory when I use fabric for an order?',
    answer: 'When you select a fabric roll for an order and specify a quantity, that amount is automatically deducted from the fabric roll\'s remaining quantity in inventory. For example, if a roll has 100kg and you use 80kg for an order, 20kg will remain in inventory.',
  },
  {
    question: 'Can I create a fabric roll while creating an order?',
    answer: 'Yes! When creating an order, under the Fabric Rolls section, click "Create New Fabric Roll". This will add the fabric to your inventory and make it available for selection. This is called "spot creation" and is useful when you receive fabric specifically for an order.',
  },
  {
    question: 'What does the QR code on inventory cards mean?',
    answer: 'Each fabric roll gets a unique QR code generated when it is created. The QR code contains the fabric roll ID and lot number for easy identification. These are for display purposes.',
  },
  {
    question: 'How does the costing calculator work?',
    answer: 'The costing page provides a quick cost estimate. Upload a picture of the garment, enter the quantity, and select a supplier. The system will calculate a total cost based on the quantity and a per-unit rate. The costs shown are estimates in INR (Indian Rupees).',
  },
  {
    question: 'How do I search and sort orders?',
    answer: 'On the Orders page, use the search bar to filter orders by client name or style number. Use the sort dropdown to arrange orders by creation date, delivery date, or timing status (late first or early first).',
  },
  {
    question: 'What do the coloured borders on order cards mean?',
    answer: 'The left border colour indicates the timing status of the latest stage transition: Green = On Time, Blue = Early, Red = Late. This gives you a quick visual overview of which orders are running behind schedule.',
  },
  {
    question: 'Where is my data stored?',
    answer: 'All data is stored locally in your browser using LocalStorage. This means your data stays on your device and is available even when offline. However, clearing your browser data will remove your saved orders and inventory. We recommend periodically noting down important information.',
  },
  {
    question: 'What is the "Intended Use" field for fabric rolls?',
    answer: 'This field categorizes your fabric: "Order-linked" means the fabric is allocated for a specific order, "Stock" means it\'s general inventory for future use, and "Sampling" means it\'s meant for sample/prototype production.',
  },
]

export default function HelpPage() {
  const [openIndex, setOpenIndex] = useState(null)

  const toggle = (index) => {
    setOpenIndex(openIndex === index ? null : index)
  }

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1 className="page-title">Help & FAQ</h1>
      </div>

      <div className="card" style={{ maxWidth: '800px' }}>
        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--mid-gray)' }}>
          <p style={{ fontSize: '14px', color: 'var(--brown)' }}>
            Find answers to common questions about using Smart Sew production tracker. Click on a question to expand the answer.
          </p>
        </div>
        {FAQ_ITEMS.map((item, index) => (
          <div key={index} className="faq-item">
            <button className="faq-question" onClick={() => toggle(index)}>
              <span>{item.question}</span>
              <span style={{ fontSize: '18px', color: 'var(--brown)', transition: 'transform 0.2s', transform: openIndex === index ? 'rotate(180deg)' : 'none' }}>
                &#9660;
              </span>
            </button>
            {openIndex === index && (
              <div className="faq-answer">{item.answer}</div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

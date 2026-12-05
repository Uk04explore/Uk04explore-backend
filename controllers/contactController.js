const asyncHandler = require('express-async-handler');
const ApiError = require('../utils/ApiError');
const ContactMessage = require('../models/ContactMessage');
const { sendEmail } = require('../config/email');

const create = asyncHandler(async (req, res) => {
  const { name, email, phone, subject, message } = req.body;
  const entry = await ContactMessage.create({ name, email, phone, subject, message });

  sendEmail({
    to: process.env.BUSINESS_NOTIFY_EMAIL,
    subject: `New website enquiry: ${subject || 'General Enquiry'}`,
    replyTo: email,
    html: `
      <h3>New message from uk04explore.com</h3>
      <p><b>Name:</b> ${name}</p>
      <p><b>Email:</b> ${email}</p>
      <p><b>Phone:</b> ${phone || '-'}</p>
      <p><b>Subject:</b> ${subject || '-'}</p>
      <p><b>Message:</b><br/>${message.replace(/\n/g, '<br/>')}</p>
    `,
  }).catch((e) => console.error('contact notify email failed', e.message));

  sendEmail({
    to: email,
    subject: 'We received your message - UK04 Explore',
    html: `<p>Hi ${name},</p><p>Thanks for reaching out to UK04 Explore. Our team will get back to you shortly.</p>`,
  }).catch((e) => console.error('contact autoreply email failed', e.message));

  res.status(201).json({ success: true, data: entry });
});

const getAll = asyncHandler(async (req, res) => {
  const messages = await ContactMessage.find().sort({ createdAt: -1 });
  res.json({ success: true, count: messages.length, data: messages });
});

const markRead = asyncHandler(async (req, res) => {
  const msg = await ContactMessage.findByIdAndUpdate(
    req.params.id,
    { isRead: true, repliedAt: req.body.replied ? new Date() : undefined },
    { new: true }
  );
  if (!msg) throw new ApiError(404, 'Message not found');
  res.json({ success: true, data: msg });
});

const remove = asyncHandler(async (req, res) => {
  const msg = await ContactMessage.findByIdAndDelete(req.params.id);
  if (!msg) throw new ApiError(404, 'Message not found');
  res.json({ success: true, data: {} });
});

module.exports = { create, getAll, markRead, remove };

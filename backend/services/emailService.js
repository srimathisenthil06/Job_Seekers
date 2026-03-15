const nodemailer = require('nodemailer');

// Create transporter
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// Send application confirmation email
const sendApplicationConfirmation = async (applicantEmail, applicantName, jobTitle) => {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: applicantEmail,
    subject: 'Application Received',
    html: `
      <h2>Application Confirmation</h2>
      <p>Dear ${applicantName},</p>
      <p>Thank you for applying to the position: <strong>${jobTitle}</strong></p>
      <p>We have received your application and will review it shortly.</p>
      <p>You will be notified about the next steps via email.</p>
      <br>
      <p>Best regards,</p>
      <p>Recruitment Team</p>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log('Application confirmation email sent');
  } catch (error) {
    console.error('Error sending email:', error);
  }
};

// Send status update email
const sendStatusUpdate = async (applicantEmail, applicantName, jobTitle, status, feedback = '') => {
  const statusMessages = {
    shortlisted: 'Your application has been shortlisted!',
    interview: 'You have been invited for an interview!',
    rejected: 'Unfortunately, your application was not successful this time.',
    selected: 'Congratulations! You have been selected for the position!'
  };

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: applicantEmail,
    subject: 'Application Status Updated',
    html: `
      <h2>Application Status Update</h2>
      <p>Dear ${applicantName},</p>
      <p>Your application for <strong>${jobTitle}</strong> has been updated.</p>
      <p><strong>Status:</strong> ${status.toUpperCase()}</p>
      <p>${statusMessages[status] || 'Your application status has been updated.'}</p>
      ${feedback ? `<p><strong>Feedback:</strong> ${feedback}</p>` : ''}
      <br>
      <p>Best regards,</p>
      <p>Recruitment Team</p>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log('Status update email sent');
  } catch (error) {
    console.error('Error sending email:', error);
  }
};

// Send interview invitation
const sendInterviewInvitation = async (applicantEmail, applicantName, jobTitle, interviewDetails = '') => {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: applicantEmail,
    subject: 'Interview Invitation',
    html: `
      <h2>Interview Invitation</h2>
      <p>Dear ${applicantName},</p>
      <p>Congratulations! You have been invited for an interview for the position: <strong>${jobTitle}</strong></p>
      ${interviewDetails ? `<p><strong>Details:</strong> ${interviewDetails}</p>` : ''}
      <p>Please prepare accordingly and we look forward to meeting you.</p>
      <br>
      <p>Best regards,</p>
      <p>Recruitment Team</p>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log('Interview invitation email sent');
  } catch (error) {
    console.error('Error sending email:', error);
  }
};

module.exports = {
  sendApplicationConfirmation,
  sendStatusUpdate,
  sendInterviewInvitation
};

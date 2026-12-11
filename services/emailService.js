require('dotenv').config();

const RESEND_API_URL = 'https://api.resend.com/emails';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const apiKey = process.env.RESEND_API_KEY;
const fromAddress = process.env.EMAIL_FROM || 'SpotSaver <onboarding@resend.dev>';
const appUrl = process.env.APP_URL || 'http://localhost:2000/spotSaver';

if (apiKey) {
    console.log(`Email service initialized (from: ${fromAddress})`);
} else {
    console.warn('RESEND_API_KEY not found. Email notifications disabled.');
}

/**
 * Validate basic email format.
 * @param {string} email
 * @returns {boolean}
 */
function isValidEmail(email) {
    return typeof email === 'string' && EMAIL_REGEX.test(email.trim());
}

/**
 * Send a transactional email through the Resend REST API.
 * @param {object} options
 * @param {string} options.to - Recipient email address
 * @param {string} options.subject - Email subject line
 * @param {string} options.html - HTML body
 * @param {string} options.text - Plain-text fallback body
 * @returns {Promise<{success: boolean, id?: string, message?: string, error?: string}>}
 */
async function sendEmail({ to, subject, html, text }) {
    if (!isValidEmail(to)) {
        return { success: false, message: 'Invalid recipient email' };
    }

    const recipient = to.trim();
    if (!apiKey) {
        console.log(`[EMAIL DISABLED] Would send to ${recipient}: ${subject}`);
        return { success: false, message: 'Resend API key not configured' };
    }

    try {
        const response = await fetch(RESEND_API_URL, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${apiKey}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                from: fromAddress,
                to: [recipient],
                subject,
                html,
                text
            })
        });

        const data = await response.json();
        if (!response.ok) {
            const errorMsg = data.message || `HTTP ${response.status}`;
            console.error('Error sending email via Resend:', errorMsg);
            return { success: false, error: errorMsg };
        }

        console.log(`Email sent to ${recipient} (ID: ${data.id})`);
        return { success: true, id: data.id };
    } catch (error) {
        console.error('Error sending email:', error.message);
        return { success: false, error: error.message };
    }
}

/**
 * Notify the next queued user that a charging spot is available.
 * @param {string} email - Recipient email address
 * @param {string} spotName - Name of the newly available spot
 */
function sendSpotAvailableEmail(email, spotName) {
    return sendEmail({
        to: email,
        subject: `SpotSaver: ${spotName} is now available`,
        html: `<p><strong>${spotName}</strong> is now available.</p><p>Claim it at <a href="${appUrl}">${appUrl}</a>.</p>`,
        text: `${spotName} is now available. Claim it at ${appUrl}`
    });
}

/**
 * Send a confirmation email when a user claims a charging spot.
 * @param {string} email - Recipient email address
 * @param {string} spotName - Name of the claimed spot
 */
function sendSpotClaimedEmail(email, spotName) {
    return sendEmail({
        to: email,
        subject: `SpotSaver: You claimed ${spotName}`,
        html: `<p>You've claimed <strong>${spotName}</strong>. Please remember the 4.5-hour charging limit and release the spot when finished at <a href="${appUrl}">${appUrl}</a>.</p>`,
        text: `You've claimed ${spotName}. Please remember the 4.5-hour charging limit and release the spot when finished at ${appUrl}.`
    });
}

module.exports = {
    isValidEmail,
    sendSpotAvailableEmail,
    sendSpotClaimedEmail
};

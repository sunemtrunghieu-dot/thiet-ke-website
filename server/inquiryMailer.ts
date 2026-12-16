import nodemailer from 'nodemailer';

export const INQUIRY_RECIPIENTS = [
  'dr.thien@letrungthien.com',
  'sunemtrunghieu@gmail.com',
] as const;

const ALLOWED_INQUIRY_TYPES = new Set([
  'Báo giá sỉ / Đại lý',
  'Tư vấn sản phẩm',
  'Hợp tác nguồn cung',
  'Gia công OEM / Xuất khẩu',
]);

const RATE_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_REQUESTS_PER_WINDOW = 5;
const ipBuckets = new Map<string, number[]>();

export interface InquiryEmailInput {
  inquiryId?: unknown;
  customerName?: unknown;
  phone?: unknown;
  email?: unknown;
  inquiryType?: unknown;
  interestedProduct?: unknown;
  message?: unknown;
}

export interface SanitizedInquiryEmailPayload {
  inquiryId: string;
  customerName: string;
  phone: string;
  email: string;
  inquiryType: string;
  interestedProduct: string;
  message: string;
}

export interface InquiryMailResult {
  status: number;
  body: {
    ok: boolean;
    configured?: boolean;
    provider?: 'resend' | 'gmail';
    error?: string;
  };
}

function cleanSingleLine(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val
    .replace(/[\r\n\t]+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function cleanMultiLine(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.replace(/\r\n/g, '\n').trim().slice(0, maxLen);
}

function isValidEmail(val: string): boolean {
  if (!val || val.length > 140) return false;
  return /^[^\s@<>()[\]\\,;:\s"]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(val);
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function checkInquiryRateLimit(ip: string): boolean {
  const key = ip || 'unknown';
  const now = Date.now();
  const prev = (ipBuckets.get(key) || []).filter(
    (ts) => now - ts < RATE_WINDOW_MS,
  );
  if (prev.length >= MAX_REQUESTS_PER_WINDOW) {
    ipBuckets.set(key, prev);
    return false;
  }
  prev.push(now);
  ipBuckets.set(key, prev);
  if (ipBuckets.size > 1000) {
    for (const [k, list] of ipBuckets.entries()) {
      if (list.every((ts) => now - ts >= RATE_WINDOW_MS)) {
        ipBuckets.delete(k);
      }
    }
  }
  return true;
}

export function validateInquiryPayload(
  raw: unknown,
):
  | {ok: true; data: SanitizedInquiryEmailPayload}
  | {ok: false; error: string} {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {ok: false, error: 'Dữ liệu gửi lên không hợp lệ.'};
  }
  const obj = raw as InquiryEmailInput;
  const customerName = cleanSingleLine(obj.customerName, 120);
  const phone = cleanSingleLine(obj.phone, 40);
  const rawEmail = cleanSingleLine(obj.email, 140);
  const email = isValidEmail(rawEmail) ? rawEmail : '';
  const rawType = cleanSingleLine(obj.inquiryType, 60);
  const inquiryType = ALLOWED_INQUIRY_TYPES.has(rawType)
    ? rawType
    : 'Tư vấn sản phẩm';
  const interestedProduct =
    cleanSingleLine(obj.interestedProduct, 160) || 'Tư vấn chung';
  const message = cleanMultiLine(obj.message, 1500);
  const inquiryIdRaw = cleanSingleLine(obj.inquiryId, 64);
  const inquiryId = /^[a-zA-Z0-9_-]{3,64}$/.test(inquiryIdRaw)
    ? inquiryIdRaw
    : '';

  if (!customerName || !phone || !message) {
    return {
      ok: false,
      error: 'Vui lòng điền Họ tên, Số điện thoại và Nội dung yêu cầu.',
    };
  }

  return {
    ok: true,
    data: {
      inquiryId,
      customerName,
      phone,
      email,
      inquiryType,
      interestedProduct,
      message,
    },
  };
}

function buildEmailContent(data: SanitizedInquiryEmailPayload) {
  const subject = `[Le Trung Thien] Yêu cầu mới: ${data.inquiryType} - ${data.customerName}`;
  const submittedTime = new Date().toLocaleString('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
  });

  const text = [
    'THÔNG TIN KHÁCH HÀNG LIÊN HỆ MỚI - CÔNG TY TNHH LÊ TRUNG THIÊN',
    '----------------------------------------------------------------',
    data.inquiryId ? `Mã yêu cầu: ${data.inquiryId}` : '',
    `Thời gian: ${submittedTime} (GMT+7)`,
    `Họ tên / Công ty: ${data.customerName}`,
    `Số điện thoại / Zalo: ${data.phone}`,
    `Email khách hàng: ${data.email || '(Không cung cấp)'}`,
    `Nhu cầu: ${data.inquiryType}`,
    `Sản phẩm quan tâm: ${data.interestedProduct}`,
    '',
    'Nội dung yêu cầu:',
    data.message,
  ]
    .filter(Boolean)
    .join('\n');

  const safeMsgHtml = escapeHtml(data.message).replace(/\n/g, '<br />');

  const html = `
  <div style="font-family: Arial, Helvetica, sans-serif; color: #1A261B; max-width: 640px; margin: 0 auto; border: 1px solid #E5E8E0; border-radius: 12px; overflow: hidden;">
    <div style="background: #315C32; color: #FFFFFF; padding: 20px 24px;">
      <p style="margin: 0; font-size: 12px; letter-spacing: 0.08em; text-transform: uppercase; color: #D8E8C5;">letrungthien.com</p>
      <h2 style="margin: 6px 0 0; font-size: 20px;">Yêu cầu liên hệ / báo giá mới</h2>
    </div>
    <div style="padding: 24px; background: #FFFFFF;">
      <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
        ${
          data.inquiryId
            ? `<tr><td style="padding: 8px 0; color: #5E6E60; width: 170px;">Mã yêu cầu:</td><td style="padding: 8px 0; font-weight: 600;">${escapeHtml(data.inquiryId)}</td></tr>`
            : ''
        }
        <tr><td style="padding: 8px 0; color: #5E6E60; width: 170px;">Thời gian nhận:</td><td style="padding: 8px 0;">${escapeHtml(submittedTime)} (GMT+7)</td></tr>
        <tr><td style="padding: 8px 0; color: #5E6E60;">Khách hàng / Công ty:</td><td style="padding: 8px 0; font-weight: 600;">${escapeHtml(data.customerName)}</td></tr>
        <tr><td style="padding: 8px 0; color: #5E6E60;">Điện thoại / Zalo:</td><td style="padding: 8px 0; font-weight: 600;">${escapeHtml(data.phone)}</td></tr>
        <tr><td style="padding: 8px 0; color: #5E6E60;">Email khách hàng:</td><td style="padding: 8px 0;">${data.email ? escapeHtml(data.email) : '<em>Không cung cấp</em>'}</td></tr>
        <tr><td style="padding: 8px 0; color: #5E6E60;">Nhu cầu:</td><td style="padding: 8px 0;">${escapeHtml(data.inquiryType)}</td></tr>
        <tr><td style="padding: 8px 0; color: #5E6E60;">Sản phẩm quan tâm:</td><td style="padding: 8px 0;">${escapeHtml(data.interestedProduct)}</td></tr>
      </table>
      <div style="margin-top: 18px; padding: 14px 16px; background: #F7F8F4; border: 1px solid #EAEDE4; border-radius: 8px;">
        <div style="font-size: 12px; font-weight: 700; color: #315C32; margin-bottom: 6px; text-transform: uppercase;">Nội dung yêu cầu</div>
        <div style="font-size: 14px; line-height: 1.6; color: #1A261B;">${safeMsgHtml}</div>
      </div>
    </div>
  </div>`;

  return {subject, text, html};
}

export async function sendInquiryNotificationEmail(
  rawPayload: unknown,
  clientIp = 'unknown',
): Promise<InquiryMailResult> {
  if (!checkInquiryRateLimit(clientIp)) {
    return {
      status: 429,
      body: {
        ok: false,
        error: 'Quá nhiều yêu cầu gửi liên tiếp. Vui lòng thử lại sau ít phút.',
      },
    };
  }

  const parsed = validateInquiryPayload(rawPayload);
  if (!parsed.ok) {
    return {
      status: 400,
      body: {ok: false, error: parsed.error},
    };
  }

  const data = parsed.data;
  const {subject, text, html} = buildEmailContent(data);

  const gmailUser = (process.env.GMAIL_USER || '').trim();
  const gmailPass = (process.env.GMAIL_APP_PASSWORD || '')
    .replace(/\s+/g, '')
    .trim();
  const resendApiKey = (process.env.RESEND_API_KEY || '').trim();
  const resendFrom =
    (process.env.RESEND_FROM_EMAIL || '').trim() ||
    'Le Trung Thien Website <onboarding@resend.dev>';

  if (resendApiKey) {
    try {
      const resp = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        signal: AbortSignal.timeout(10000),
        body: JSON.stringify({
          from: resendFrom,
          to: [...INQUIRY_RECIPIENTS],
          ...(data.email ? {reply_to: data.email} : {}),
          subject,
          text,
          html,
        }),
      });
      if (resp.ok) {
        return {
          status: 200,
          body: {ok: true, configured: true, provider: 'resend'},
        };
      }
      const errBody = await resp.text();
      console.error('[inquiryMailer] Resend API failed:', resp.status, errBody);
      if (!gmailUser || !gmailPass) {
        return {
          status: 502,
          body: {
            ok: false,
            configured: true,
            error: 'Dịch vụ gửi email Resend tạm thời không phản hồi.',
          },
        };
      }
    } catch (err) {
      console.error('[inquiryMailer] Resend request error:', err);
      if (!gmailUser || !gmailPass) {
        return {
          status: 502,
          body: {
            ok: false,
            configured: true,
            error: 'Không thể kết nối máy chủ gửi email.',
          },
        };
      }
    }
  }

  if (gmailUser && gmailPass) {
    try {
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        connectionTimeout: 10000,
        greetingTimeout: 10000,
        socketTimeout: 15000,
        auth: {
          user: gmailUser,
          pass: gmailPass,
        },
      });
      await transporter.sendMail({
        from: `"Le Trung Thien Website" <${gmailUser}>`,
        to: INQUIRY_RECIPIENTS.join(', '),
        ...(data.email ? {replyTo: data.email} : {}),
        subject,
        text,
        html,
      });
      return {
        status: 200,
        body: {ok: true, configured: true, provider: 'gmail'},
      };
    } catch (err) {
      console.error('[inquiryMailer] Gmail SMTP error:', err);
      return {
        status: 502,
        body: {
          ok: false,
          configured: true,
          error: 'Không thể gửi email qua Gmail SMTP.',
        },
      };
    }
  }

  return {
    status: 200,
    body: {
      ok: false,
      configured: false,
      error: 'Email notification credentials are not configured on the server.',
    },
  };
}

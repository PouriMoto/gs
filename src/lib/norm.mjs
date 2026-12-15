// نرمال‌سازی مشترک جستجو (ساخت ایندکس + مرورگر): ی/ک عربی، نیم‌فاصله، ارقام فارسی/عربی، حروف کوچک
export const norm = s => String(s || '').toLowerCase().replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/[\u200c\u200f\u064b-\u065f]/g, ' ').replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\s+/g, ' ').trim();

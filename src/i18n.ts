import type { Language } from './types'

const labels = {
  home: ['خانه', 'Home'], products: ['محصولات', 'Products'], categories: ['دسته‌بندی‌ها', 'Categories'],
  offers: ['پیشنهادها', 'Offers'], new: ['تازه‌رسیده‌ها', 'New arrivals'], search: ['جست‌وجو', 'Search'],
  account: ['حساب کاربری', 'Account'], cart: ['سبد خرید', 'Bag'], wishlist: ['علاقه‌مندی‌ها', 'Saved'],
  compare: ['مقایسه', 'Compare'], add: ['افزودن به سبد', 'Add to bag'], added: ['اضافه شد', 'Added'], addedToBag: ['به سبد خرید اضافه شد.', 'Added to your bag.'], addedToCompare: ['به مقایسه اضافه شد.', 'Added to comparison.'], removedFromCompare: ['از مقایسه حذف شد.', 'Removed from comparison.'], view: ['مشاهده محصول', 'View product'],
  details: ['جزئیات محصول', 'Product details'], price: ['قیمت', 'Price'], stock: ['موجود', 'In stock'],
  unavailable: ['به‌زودی', 'Out of stock'], rating: ['امتیاز', 'Rating'], reviews: ['دیدگاه', 'reviews'],
  filter: ['فیلتر', 'Filter'], sort: ['مرتب‌سازی', 'Sort'], brand: ['برند', 'Brand'], category: ['دسته‌بندی', 'Category'],
  all: ['همه محصولات', 'All products'], clear: ['پاک‌کردن', 'Clear'], apply: ['اعمال فیلتر', 'Apply filters'],
  empty: ['اینجا هنوز چیزی نیست.', 'Nothing here just yet.'], continue: ['ادامه خرید', 'Continue shopping'],
  subtotal: ['جمع جزء', 'Subtotal'], shipping: ['هزینه ارسال', 'Shipping'], total: ['مبلغ نهایی', 'Total'],
  checkout: ['ادامه و ثبت سفارش', 'Continue to checkout'], remove: ['حذف', 'Remove'], quantity: ['تعداد', 'Quantity'],
  coupon: ['کد تخفیف', 'Discount code'], couponHint: ['کد را وارد کنید', 'Enter your code'], useCode: ['اعمال کد', 'Apply code'],
  faq: ['پرسش‌های رایج', 'FAQs'], about: ['درباره ما', 'About'], contact: ['تماس با ما', 'Contact'],
  shippingInfo: ['ارسال و بازگشت', 'Shipping & returns'], terms: ['قوانین', 'Terms'], privacy: ['حریم خصوصی', 'Privacy'],
  more: ['بیشتر بدانید', 'Discover more'], newTitle: ['انتخاب‌های تازه', 'The latest, considered'],
  best: ['محبوب‌های نُکسرا', 'Most wanted'], story: ['فناوری، با نگاه انسانی', 'Technology, with a human touch'],
  shop: ['دیدن همه محصولات', 'Explore the collection'], newsletter: ['نامه‌ای برای علاقه‌مندان فناوری', 'A note for curious minds'],
  email: ['نشانی ایمیل', 'Email address'], subscribe: ['عضویت', 'Subscribe'],
  support: ['پشتیبانی واقعی، هر روز', 'Real support, every day'], secure: ['پرداخت امن و آسان', 'Simple, secure checkout'],
  warranty: ['ضمانت اصالت کالا', 'Authenticity guaranteed'], delivery: ['ارسال به سراسر ایران', 'Delivery across Iran'],
  formName: ['نام و نام خانوادگی', 'Full name'], formPhone: ['شماره همراه', 'Mobile number'], formAddress: ['نشانی کامل', 'Full address'],
  formEmail: ['ایمیل', 'Email'], formPassword: ['گذرواژه', 'Password'], login: ['ورود', 'Sign in'], register: ['ساخت حساب', 'Create account'],
  demo: ['این بخش نمایشی است؛ حساب یا پرداخت واقعی انجام نمی‌شود.', 'This is a demo. No account or payment is processed.'],
  orderSuccess: ['سفارش شما ثبت شد', 'Your order is in'], orderNumber: ['شماره سفارش', 'Order number'],
  status: ['وضعیت', 'Status'], orders: ['سفارش‌های من', 'Order history'], profile: ['پروفایل', 'Profile'],
  noResults: ['نتیجه‌ای پیدا نشد.', 'No matching results found.'], discover: ['انتخابی فراتر از روزمره', 'Make room for better'],
  searchPlaceholder: ['جست‌وجوی محصول، برند یا دسته...', 'Search products, brands, categories...'],
  close: ['بستن', 'Close'], save: ['ذخیره', 'Save'], color: ['رنگ', 'Color'], inCompare: ['افزوده شد', 'Added'],
  addToCompare: ['افزودن به مقایسه', 'Add to comparison'], removeFromCompare: ['حذف از مقایسه', 'Remove from comparison'],
  compareLimit: ['حداکثر چهار محصول را می‌توانید مقایسه کنید.', 'You can compare up to four products.'],
  couponSuccess: ['کد تخفیف با موفقیت اعمال شد.', 'Discount code applied.'], couponError: ['کد تخفیف معتبر نیست.', 'That code is not valid.'],
  orderDelivered: ['تحویل شده', 'Delivered'], orderShipped: ['در مسیر ارسال', 'On the way'], orderProcessing: ['در حال آماده‌سازی', 'Processing'],
  shippingFree: ['رایگان', 'Free'], readMore: ['ادامه مطلب', 'Read the story'],
} satisfies Record<string, [string, string]>

export type LabelKey = keyof typeof labels
export const t = (language: Language, key: LabelKey) => labels[key][language === 'fa' ? 0 : 1]
export const productName = (language: Language, value: { name: string; nameEn: string }) => language === 'fa' ? value.name : value.nameEn
export const brandName = (language: Language, value: { brand: string; brandEn: string }) => language === 'fa' ? value.brand : value.brandEn
export const description = (language: Language, value: { description: string; descriptionEn: string }) => language === 'fa' ? value.description : value.descriptionEn
export const formatPrice = (amount: number, language: Language) => `${new Intl.NumberFormat(language === 'fa' ? 'fa-IR' : 'en-US').format(amount)} ${language === 'fa' ? 'تومان' : 'toman'}`
export const normalizeDigits = (value: string) => value
  .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0))
  .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))

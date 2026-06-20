// مصفوفة مؤقتة في الذاكرة لتخزين آخر نتائج قادمة من n8n (لتجربتها مباشرة)
let sharedData = {
  product: { name: "سافاج ديور", type: "أصلي وكالة", size: "100 مل" },
  offers: []
};

export default async function handler(req, res) {
  // تفعيل السماح بالوصول للمتصفح (CORS)
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, x-api-key');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // 1. التحقق من كود الأمان القادم من n8n
  const apiKeyReceived = req.headers['x-api-key']; 
  const myTrueSecret = process.env.MY_API_SECRET; // يقرأ القيمة المخزنة في فيرسل

  // 2. إذا طلب المتصفح البيانات (GET)
  if (req.method === 'GET') {
    return res.status(200).json(sharedData);
  }

  // 3. إذا أرسل n8n البيانات الجديدة (POST)
  if (req.method === 'POST') {
    if (apiKeyReceived !== myTrueSecret) {
      return res.status(401).json({ error: 'غير مصرح لك بالوصول! كود الأمان خاطئ.' });
    }

    // تحديث البيانات بالبيانات الحقيقية القادمة من n8n
    const { product, offers } = req.body;
    if (product) sharedData.product = product;
    if (offers) sharedData.offers = offers;

    return res.status(200).json({ success: true, message: "تم تحديث الأسعار بنجاح" });
  }

  return res.status(455).json({ error: 'الطلب غير مدعوم' });
}
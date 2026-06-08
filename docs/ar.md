# Native SPA — توثيق الـ API

## المحتويات

1. [main.ts](#maints)
2. [router/router.ts](#routerrouterts)
3. [navigation/initnavigation.ts](#navigationinitnavigationts)
4. [app/appRoot.ts](#appapprootts)
5. [pages/](#pages)
   - [الرئيسية](#home)
   - [المنتجات](#product)
   - [العربة](#cart)
   - [الدفع](#checkout)
   - [404](#404)
6. [data/product-data.ts](#dataproduct-datats)

---

## main.ts

**الدور:** نقطة بداية التطبيق. شغالة البوتستراب بتاع الـ SPA.

### `bootstrap()`

| الخاصية   | التفاصيل |
|-----------|---------|
| الوظيفة   | ترسم الهيكل الأساسي، تشغل الراوتر، وتفعيل التنقل |
| المدخلات  | ولا حاجة |
| المخرجات  | `void` |
| السلوك    | 1. تحط `AppRoot.render()` جوه `#app`<br>2. تستدعي `handleRoute()` عشان الراوت الأولي<br>3. تستدعي `initNavigation()` عشان تشتغل الـ click و popstate |

```ts
function bootstrap(): void
```

بتتنفذ على طول في الآخر.

---

## router/router.ts

**الدور:** نظام الراوتر الأساسي. فيه الـ `Page` contract، خريطة المسارات، وـ handleRoute.

### `interface Page`

| الميثود     | التوقيع                               | الوظيفة                             |
|------------|---------------------------------------|-------------------------------------|
| `render()` | `() => string`                        | ترجع HTML نصي بتاع الصفحة           |
| `init()`   | `(signal?: AbortSignal) => void`      | بتشتغل بعد render — عشان تعلق events أو تجيب داتا |
| `destroy()`| `() => void`                          | التنظيف قبل ما الصفحة تترفع          |

```ts
interface Page {
  render(): string;
  init?(signal?: AbortSignal): void;
  destroy?(): void;
}
```

### `routes`

| الخاصية   | التفاصيل |
|-----------|---------|
| النوع     | `Record<string, () => Promise<Page>>` |
| الوظيفة   | تربط مسارات URL بصفحات يتم تحميلها lazily |
| السلوك    | كل قيمة دالة بتنادي `import()` وترجع `Page` object |

```ts
const routes: Record<string, () => Promise<Page>>
```

| المفتاح      | import متأخر → التصدير          |
|-------------|-------------------------------|
| `"/"`       | `pages/home/home.js` → `HomePage` |
| `"/product"`| `pages/product/product.js` → `productPage` |
| `"/cart"`   | `pages/cart/cart.js` → `cartPage` |
| `"/checkout"`| `pages/checkout/checkout.js` → `checkoutPage` |
| `"/**"`     | `pages/404/404.js` → `NotFoundPage` (fallback) |

### `handleRoute()`

| الخاصية   | التفاصيل |
|-----------|---------|
| الوظيفة   | تنتقل للصفحة اللي تطابق `window.location.pathname` |
| المدخلات  | ولا حاجة |
| المخرجات  | `Promise<void>` |
| السلوك    | 1. تلغي `AbortController` بتاع الصفحة اللي فاتت (تشغيل الـ cleanup)<br>2. تعمل `AbortController` جديد<br>3. تظهر spinner في `#router-view`<br>4. تدور على route handler في `routes` (لو ملقتش تروح لـ `/**`)<br>5. تستنى الـ dynamic `import()`<br>6. تحط `view.innerHTML = page.render()`<br>7. تنادي `page.init(controller.signal)` |

**سيناريو المستخدم:** كل ما المستخدم يضغط على رابط أو يدوس forward/back، `handleRoute()` بتشتغل. المستخدم بيشوف spinner لحد ما الـ page chunk يتحمل، بعدين محتوى الصفحة الجديدة يظهر.

---

## navigation/initnavigation.ts

**الدور:** بتتولى إدارة الـ History API — تعترض ضغطات اللينكات وتتعامل مع back/forward.

### `initNavigation()`

| الخاصية   | التفاصيل |
|-----------|---------|
| الوظيفة   | تركب listeners على الـ click و popstate |
| المدخلات  | ولا حاجة |
| المخرجات  | `void` |
| السلوك    | **Click listener:** بتعترض أي click على `document`. لو العنصر (أو واحد من أصوله) عنده `[data-route]`، تقرأ `href` وتستدعي `pushStateHandle()`. وبتعمل `preventDefault()` عشان تمنع التنقل التقليدي.<br><br>**Popstate listener:** على back/forward، تستدعي `popStateHandle()` اللي بتنفذ `handleRoute()`. |

### `pushStateHandle(data, title, url)`

| الخاصية   | التفاصيل |
|-----------|---------|
| الوظيفة   | تضيف entry جديد في history وتنتقل للصفحة |
| المدخلات  | `data: any` — state object (بيتخزن في `history.state`)<br>`title: string` — عنوان الصفحة (مش مستخدم حالياً)<br>`url: string` — مسار URL الجديد |
| المخرجات  | `void` |
| السلوك    | `window.history.pushState(data, title, url)` وبعدين `handleRoute()` |

**سيناريو المستخدم:** لما المستخدم يضغط "Add to Cart" في صفحة المنتجات، `pushStateHandle({ productId: id }, "", "/cart")` بتننادى. ده بيضيف entry جديد في history بتاع المتصفح ويرسم صفحة العربة.

### `popStateHandle()`

| الخاصية   | التفاصيل |
|-----------|---------|
| الوظيفة   | تتعامل مع التنقل بالـ back/forward بتاع المتصفح |
| المدخلات  | ولا حاجة |
| المخرجات  | `void` |
| السلوك    | ببساطة بتستدعي `handleRoute()` اللي بتقرأ الـ URL الحالي من `window.location.pathname` وترسم الصفحة اللي تناسبه. |

**سيناريو المستخدم:** لما المستخدم يدوس back في المتصفح، الحدث `popstate` بيشتغل → `popStateHandle()` → `handleRoute()` ترسم الراوت اللي فات. الصفحة غالباً موجودة في cache المتصفح فبتظهر على طول.

---

## app/appRoot.ts

**الدور:** هيكل التطبيق — الـ nav bar ومكان المحتوى الأساسي.

### `AppRoot: Page`

| الميثود      | السلوك |
|-------------|--------|
| `render()`  | ترجع HTML كامل للهيكل: div داكن مع nav مثبت (Home, Product, Cart, Checkout — كلها بـ `data-route`) وـ `<main id="router-view">` اللي المحتوى بيتحقن فيه |
| `init()`    | تطبع "App root initialized" |
| `destroy()` | تطبع "App root destroyed" |

كل لينكات التنقل فيها `data-route` عشان `initNavigation()` تشتغل عليها بدل ما تعمل reload للصفحة.

---

## صفحات

كل صفحة بتتبع `interface Page`. كل واحدة في مجلد منفصل مع ملف `.html` بيتم استيراده بـ `?raw`.

### الرئيسية — Home

`src/pages/home/home.ts` → `HomePage`

| الميثود      | السلوك |
|-------------|--------|
| `render()`  | ترجع `<h1>Home</h1>` من الـ template |
| `init()`    | تطبع "Home page initialized" |
| `destroy()` | تطبع "Home page destroyed" |

---

### المنتجات — Product

`src/pages/product/product.ts` → `productPage`

| الميثود      | السلوك |
|-------------|--------|
| `render()`  | ترجع HTML الشبكة بتاعة المنتجات من الـ template (3 كروت منتج ثابتة) |
| `init()`    | تعلق click delegation listener على `#router-view`. لما المستخدم يضغط على زرار عليه `[data-product-id]`، تستدعي `pushStateHandle({ productId: id }, "", "/cart")` عشان تنتقل للعربة |
| `destroy()` | تشيل الـ click listener وتفضي المرجع بتاع الـ handler |

**سيناريو المستخدم:** المستخدم يشوف 3 منتجات (Angular, React, Vue). الماوس على "Add to Cart" ينقله لصفحة العربة ويمرر id المنتج عبر history state.

---

### العربة — Cart

`src/pages/cart/cart.ts` → `cartPage`

| الميثود      | السلوك |
|-------------|--------|
| `render()`  | ترجع هيكل العربة من الـ template (عنوان، div المحتوى، زرار checkout + continue shopping) |
| `init()`    | تقرأ `history.state.productId`. لو فيه product ID، تدور على المنتج في `products` array وتظهر تفاصيله في `#cart-content`. لو مفيش، تظهر "Your cart is empty." |
| `destroy()` | ولا حاجة |

**سيناريو المستخدم:** لما يوصل من صفحة المنتجات للعربة، المستخدم يشوف المنتج اللي ضافوه. يقدر يضغط "Proceed to Checkout" (`/checkout`) أو "Continue Shopping" (`/product`). لو دخل على `/cart` مباشرة، يشوف رسالة "Your cart is empty."

---

### الدفع — Checkout

`src/pages/checkout/checkout.ts` → `checkoutPage`

| الميثود      | السلوك |
|-------------|--------|
| `render()`  | ترجع تأكيد الطلب من الـ template ("Thank you for your order!" + لينك "Back to Home") |
| `init()`    | ولا حاجة |
| `destroy()` | ولا حاجة |

---

### 404

`src/pages/404/404.ts` → `NotFoundPage`

| الميثود      | السلوك |
|-------------|--------|
| `render()`  | ترجع صفحة 404 من الـ template (عنوان "404" كبير + "Page Not Found") |
| `init()`    | تطبع "404 page initialized" |
| `destroy()` | تطبع "404 page destroyed" |

---

## data/product-data.ts

**الدور:** داتا المنتجات الثابتة اللي بتستخدمها صفحة المنتجات والعربة.

### `interface Product`

```ts
interface Product {
  id: number;
  name: string;
  price: number;
  description: string;
}
```

### `products: Product[]`

مصفوفة static فيها 3 منتجات:

| id | name    | price | الوصف |
|----|---------|-------|-------|
| 1  | angular | 100   | إطار عمل SPA بدون zone |
| 2  | react   | 200   | مكتبة مكونات بـ JSX |
| 3  | vue     | 300   | إطار عمل تفاعلي بالمكونات |

---

## تدفق التنقل (من البداية للنهاية)

```
المستخدم يضغط "Product" في الـ nav
  → `[data-route]` click يتعترض من `initNavigation`
  → `pushStateHandle({}, "", "/product")`
  → `history.pushState` + `handleRoute()`
  → spinner يظهر في #router-view
  → `import("./pages/product/product.js")` يتحمل
  → `productPage.render()` ← HTML شبكة المنتجات
  → `productPage.init()` ← يعلق listener الـ Add to Cart

المستخدم يضغط "Add to Cart" على Angular
  → handler صفحة المنتجات يستدعي `pushStateHandle({ productId: "1" }, "", "/cart")`
  → `history.pushState` + `handleRoute()`
  → AbortController بتاع الصفحة اللي فاتت يشتغل → productPage.destroy() ينظف الـ listener
  → spinner يظهر
  → `import("./pages/cart/cart.js")` يتحمل
  → `cartPage.render()` ← هيكل العربة
  → `cartPage.init()` ← يقرأ history.state ← يرسم تفاصيل Angular

المستخدم يضغط Back في المتصفح
  → `popstate` يشتغل → `popStateHandle()` → `handleRoute()`
  → يقرأ `/product` من URL
  → يحمل صفحة المنتجات (من cache)
  → المستخدم يشوف صفحة المنتجات تاني
```

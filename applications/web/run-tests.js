const fs = require('fs');
const http = require('http');
const https = require('https');
const path = require('path');

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) {
    return;
  }

  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) {
      continue;
    }

    const eqIndex = line.indexOf('=');
    if (eqIndex <= 0) {
      continue;
    }

    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();

    if (
      value.length >= 2 &&
      ((value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'")))
    ) {
      value = value.slice(1, -1);
    }

    if (process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

loadEnvFile(path.resolve(__dirname, '..', 'api', '.env'));
loadEnvFile(path.resolve(__dirname, '.env.local'));

const API_PORT = process.env.API_PORT || process.env.PORT || '5000';
const API_BASE_URL = (
  process.env.API_URL ||
  (process.env.NEXT_PUBLIC_API_URL
    ? process.env.NEXT_PUBLIC_API_URL.replace(/\/api\/?$/, '')
    : `http://localhost:${API_PORT}`)
).replace(/\/+$/, '');
const WEB_BASE_URL = (
  process.env.WEB_URL ||
  process.env.NEXT_PUBLIC_APP_URL ||
  process.env.CLIENT_URL ||
  'http://localhost:3000'
).replace(/\/+$/, '');
const ADMIN_EMAIL = process.env.TEST_ADMIN_EMAIL || 'admin@mail.com';
const ADMIN_PASSWORD = process.env.TEST_ADMIN_PASSWORD || '123';
const REQUEST_TIMEOUT_MS = Number(process.env.TEST_TIMEOUT_MS || 10000);

function requestJson(method, url, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const parsed = new URL(url);
    const client = parsed.protocol === 'https:' ? https : http;
    const payload = body !== null ? JSON.stringify(body) : null;
    const reqHeaders = { ...headers };

    if (payload !== null) {
      reqHeaders['Content-Type'] = 'application/json';
      reqHeaders['Content-Length'] = Buffer.byteLength(payload);
    }

    const req = client.request(
      {
        hostname: parsed.hostname,
        port: parsed.port || (parsed.protocol === 'https:' ? 443 : 80),
        path: parsed.pathname + parsed.search,
        method,
        headers: reqHeaders,
        timeout: REQUEST_TIMEOUT_MS,
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => {
          data += chunk;
        });
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, headers: res.headers, data: JSON.parse(data) });
          } catch (e) {
            resolve({ status: res.statusCode, headers: res.headers, raw: data });
          }
        });
      }
    );

    req.on('timeout', () => {
      req.destroy(new Error(`Request timed out after ${REQUEST_TIMEOUT_MS}ms: ${method} ${url}`));
    });
    req.on('error', reject);

    if (payload !== null) {
      req.write(payload);
    }
    req.end();
  });
}

async function get(url, headers = {}) {
  return requestJson('GET', url, null, headers);
}

async function post(url, body, headers = {}) {
  return requestJson('POST', url, body, headers);
}

function isConnRefused(err) {
  return (
    err?.code === 'ECONNREFUSED' ||
    (Array.isArray(err?.errors) && err.errors.some((e) => e?.code === 'ECONNREFUSED'))
  );
}

async function runAllTests() {
  console.log('================================================================');
  console.log('STARTING PROTEIN SHACK FULL-STACK COMPREHENSIVE TEST SUITE');
  console.log(`API: ${API_BASE_URL}`);
  console.log(`WEB: ${WEB_BASE_URL}`);
  console.log('================================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`[PASS] ${message}`);
      passed++;
    } else {
      console.error(`[FAIL] ${message}`);
      failed++;
    }
  }

  try {
    // TEST 1: Backend Products API
    console.log(`--- 1. Testing Backend Catalog API (${API_BASE_URL}/api/products) ---`);
    const productsRes = await get(`${API_BASE_URL}/api/products`);
    assert(productsRes.status === 200, `Products API status is 200 (Got ${productsRes.status})`);
    const products = productsRes.data?.products || productsRes.data;
    assert(Array.isArray(products) && products.length > 0, `Products returned: ${Array.isArray(products) ? products.length : 0} items`);
    const sampleProduct = Array.isArray(products) && products.length > 0 ? products[0] : null;
    if (sampleProduct) {
      console.log(`Sample Product: "${sampleProduct.name}" (ID: ${sampleProduct.id}, Price: Rp ${sampleProduct.price})\n`);
    } else {
      console.error('No sample product available; dependent checkout/tracking assertions will be skipped.\n');
    }

    // TEST 2: Admin Auth & Login
    console.log(`--- 2. Testing Admin Authentication (${API_BASE_URL}/api/auth/login) ---`);
    const loginRes = await post(`${API_BASE_URL}/api/auth/login`, {
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
    });
    assert(loginRes.status === 200, `Admin Login HTTP 200 (Got ${loginRes.status})`);
    assert(loginRes.data && loginRes.data.success === true, 'Admin Login success=true');
    const token = loginRes.data?.token || loginRes.data?.data?.token;
    assert(!!token, 'Admin JWT token obtained successfully');
    const authHeaders = token ? { Authorization: `Bearer ${token}` } : {};
    console.log(`Logged in as Admin: ${ADMIN_EMAIL}\n`);

    // TEST 3: Admin Overview Analytics API
    console.log(`--- 3. Testing Admin Overview Analytics (${API_BASE_URL}/api/admin/overview) ---`);
    const overviewRes = await get(`${API_BASE_URL}/api/admin/overview`, authHeaders);
    assert(overviewRes.status === 200, `Admin overview status is 200 (Got ${overviewRes.status})`);
    assert(overviewRes.data && overviewRes.data.success !== false, 'Admin overview analytics response valid');
    const analytics = overviewRes.data?.data || overviewRes.data || {};
    console.log(`Analytics: Revenue=Rp ${analytics.totalRevenue || 0}, Orders=${analytics.totalOrders || 0}, Products=${analytics.totalProducts || 0}\n`);

    // TEST 4: Frontend Checkout API ("Bayar Sekarang" simulation)
    let trackingToken = null;
    let orderNumber = null;
    if (sampleProduct) {
      console.log(`--- 4. Testing Frontend Checkout API (${WEB_BASE_URL}/api/checkout) ---`);
      const checkoutPayload = {
        recipientName: 'David Lee',
        recipientPhone: '081298765432',
        recipientEmail: 'david.lee@example.com',
        shippingAddress: 'Jl. Senopati Suites Tower 2 No. 12B',
        district: 'Kebayoran Baru',
        city: 'Jakarta Selatan',
        province: 'DKI Jakarta',
        postalCode: '12190',
        courierName: 'JNE YES (Express)',
        notes: 'Harap titipkan di resepsionis lobi.',
        items: [
          {
            productId: sampleProduct.id,
            name: sampleProduct.name,
            price: sampleProduct.price,
            quantity: 2,
            image: sampleProduct.imageUrl || '/logo.png',
            packType: 'single',
          },
        ],
      };

      const checkoutRes = await post(`${WEB_BASE_URL}/api/checkout`, checkoutPayload);
      assert(checkoutRes.status === 200, `Checkout HTTP status is 200 (Got ${checkoutRes.status})`);
      assert(checkoutRes.data && checkoutRes.data.success === true, 'Checkout returns success=true');
      assert(!!checkoutRes.data?.trackingToken, `Checkout generated trackingToken: ${checkoutRes.data?.trackingToken}`);
      assert(!!checkoutRes.data?.orderNumber, `Checkout generated orderNumber: ${checkoutRes.data?.orderNumber}`);
      trackingToken = checkoutRes.data?.trackingToken || null;
      orderNumber = checkoutRes.data?.orderNumber || null;
      console.log(`Placed order: ${orderNumber} | Tracking Token: ${trackingToken} | Total: Rp ${checkoutRes.data?.totalAmount}\n`);
    }

    // TEST 5: Frontend Live Tracking API
    if (trackingToken) {
      console.log(`--- 5. Testing Frontend Live Tracking API (${WEB_BASE_URL}/api/tracking/[token]) ---`);
      const trackingRes = await get(`${WEB_BASE_URL}/api/tracking/${trackingToken}`);
      assert(trackingRes.status === 200, `Tracking API HTTP 200 (Got ${trackingRes.status})`);
      const trackingData = trackingRes.data;
      assert(trackingData?.orderNumber === orderNumber, `Tracking orderNumber matches: ${trackingData?.orderNumber}`);
      assert(Boolean(trackingData?.shippingAddress?.includes('Senopati')), 'Tracking address snapshot verified');
      assert(trackingData?.courierName === 'JNE YES (Express)', `Tracking courierName verified: ${trackingData?.courierName}`);
      assert(trackingData?.shippingCourier === 'JNE YES (Express)', `Tracking shippingCourier verified: ${trackingData?.shippingCourier}`);
      assert(Array.isArray(trackingData?.items) && trackingData.items.length === 1, 'Tracking items count = 1');
      assert(Array.isArray(trackingData?.statusLogs) && trackingData.statusLogs.length >= 1, 'Tracking status logs present');
      console.log(`Live Tracking Payload Verified: Status=${trackingData?.status}, Courier=${trackingData?.shippingCourier}\n`);
    }

    // TEST 6: Backend Admin Orders API verification
    console.log(`--- 6. Testing Backend Admin Orders API (${API_BASE_URL}/api/admin/orders) ---`);
    const adminOrdersRes = await get(`${API_BASE_URL}/api/admin/orders`, authHeaders);
    assert(adminOrdersRes.status === 200, `Admin orders status is 200 (Got ${adminOrdersRes.status})`);
    const ordersList = adminOrdersRes.data?.orders || adminOrdersRes.data?.data || adminOrdersRes.data;
    if (orderNumber) {
      const foundNewOrder = Array.isArray(ordersList) ? ordersList.find((o) => o.orderNumber === orderNumber) : null;
      assert(!!foundNewOrder, `New order ${orderNumber} visible in Admin Orders table`);
      console.log(`Admin Order Verified: #${foundNewOrder?.orderNumber}, Total: Rp ${foundNewOrder?.totalAmount || foundNewOrder?.total}, Status: ${foundNewOrder?.status}\n`);
    }

    // TEST 7: Frontend Public Pages Rendering (HTTP 200 OK)
    console.log(`--- 7. Testing Frontend Public Pages Rendering (${WEB_BASE_URL}) ---`);
    const publicPages = [
      '/',
      '/products',
      '/new-arrivals',
      '/bundles',
      '/calculator',
      '/cart',
      '/checkout',
      ...(trackingToken ? [`/tracking/${trackingToken}`] : []),
      '/about',
      '/contact',
    ];

    for (const page of publicPages) {
      const pageRes = await get(`${WEB_BASE_URL}${page}`);
      assert(pageRes.status === 200, `Public Page ${WEB_BASE_URL}${page} returned HTTP 200 (Got ${pageRes.status})`);
    }

    const legacyCookiesRes = await get(`${WEB_BASE_URL}/cookies`);
    assert(
      legacyCookiesRes.status === 307 || legacyCookiesRes.status === 308,
      `Legacy /cookies redirects with HTTP 307/308 (Got ${legacyCookiesRes.status})`
    );
    assert(
      Boolean(legacyCookiesRes.headers?.location?.includes('/products')),
      `Legacy /cookies redirects to /products (${legacyCookiesRes.headers?.location})`
    );

    // TEST 8: Admin Route Protection (RBAC Middleware)
    console.log('\n--- 8. Testing Admin Route Protection (Middleware RBAC Guard) ---');
    const unauthAdminRes = await get(`${WEB_BASE_URL}/admin`);
    assert(unauthAdminRes.status === 307, `Unauthenticated /admin redirects with HTTP 307 (Got ${unauthAdminRes.status})`);
    assert(
      Boolean(unauthAdminRes.headers?.location?.includes('/login')),
      `Unauthenticated /admin redirects to login: ${unauthAdminRes.headers?.location}`
    );

    // TEST 9: Authenticated Admin Pages (with Admin Cookie)
    console.log('\n--- 9. Testing Authenticated Admin Pages with Admin Session ---');
    const adminCookieHeaders = {
      Cookie: `auth_token=${token || ''}; user_role=ADMIN`,
    };

    const adminPages = [
      '/admin',
      '/admin/orders',
      '/admin/products',
      '/admin/vouchers',
      '/admin/cart-rules',
    ];

    for (const page of adminPages) {
      const pageRes = await get(`${WEB_BASE_URL}${page}`, adminCookieHeaders);
      assert(pageRes.status === 200, `Admin Page ${WEB_BASE_URL}${page} returned HTTP 200 with admin cookie (Got ${pageRes.status})`);
    }

    console.log('\n================================================================');
    if (failed === 0) {
      console.log(`ALL TESTS PASSED! (${passed} PASSED, 0 FAILED)`);
      console.log('================================================================');
    } else {
      console.error(`TESTS COMPLETED WITH FAILURES (${passed} PASSED, ${failed} FAILED)`);
      console.log('================================================================');
      process.exit(1);
    }
  } catch (err) {
    if (isConnRefused(err)) {
      console.error('\nConnection refused while running tests.');
      console.error(`Ensure both servers are running before executing tests (API: ${API_BASE_URL}, WEB: ${WEB_BASE_URL}).`);
      console.error('Start them with: npm run dev:backend  and  npm run dev:frontend');
    } else {
      console.error('Test execution error:', err);
    }
    process.exit(1);
  }
}

runAllTests();

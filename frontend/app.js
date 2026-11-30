
const API = "https://miniinventory.onrender.com";

let products = [];
let editingProductId = null;
let allTransactions = [];
let filteredTransactions = [];

// =========================================================
// START
// =========================================================

document.addEventListener("DOMContentLoaded", () => {

  setupAuth();

  setupNavigation();

  setupSidebar();

  setupNotifications();

  setupProductForm();

  setupEditProduct();

  setupAI();

  setupReportExport();

  setupTransactionFilters();

  setupSettings();

  setupTheme();

  updateDateTime();

  if (!window.stocklyDateTimeStarted) {

    window.stocklyDateTimeStarted = true;

    setInterval(
      updateDateTime,
      1000
    );

  }

});
// =========================================================
// SHOW AUTHENTICATED APP
// =========================================================

function showAuthenticatedApp() {

  const authScreen =
    document.getElementById("authScreen");

  const appShell =
    document.getElementById("appShell");

  if (authScreen) {
    authScreen.classList.remove("active");
    authScreen.style.display = "none";
  }

  if (appShell) {
    appShell.classList.add("active");
    appShell.style.display = "flex";
  }

  updateDashboardGreeting();
  loadSettings();
  loadProducts();
}
// =========================================================
// AUTHENTICATION
// =========================================================

function setupAuth() {

  const authScreen =
    document.getElementById("authScreen");

  const appShell =
    document.getElementById("appShell");

  const loginContainer =
    document.getElementById("loginContainer");

  const registerContainer =
    document.getElementById("registerContainer");

  const loginForm =
    document.getElementById("loginForm");

  const registerForm =
    document.getElementById("registerForm");

  const showRegisterBtn =
    document.getElementById("showRegisterBtn");

  const showLoginBtn =
    document.getElementById("showLoginBtn");

  if (!authScreen || !appShell) {
    return;
  }


  // -----------------------------------------
  // SHOW LOGIN / REGISTER
  // -----------------------------------------

  showRegisterBtn?.addEventListener(
    "click",
    () => {

      loginContainer?.classList.remove("active");

      registerContainer?.classList.add("active");

      clearAuthMessages();

    }
  );


  showLoginBtn?.addEventListener(
    "click",
    () => {

      registerContainer?.classList.remove("active");

      loginContainer?.classList.add("active");

      clearAuthMessages();

    }
  );


  // -----------------------------------------
  // PASSWORD TOGGLE
  // -----------------------------------------

  document
    .querySelectorAll(".password-toggle")
    .forEach(button => {

      button.addEventListener(
        "click",
        () => {

          const targetId =
            button.dataset.target;

          const input =
            document.getElementById(targetId);

          if (!input) {
            return;
          }


          if (input.type === "password") {

            input.type = "text";

            button.textContent = "😑";

            button.setAttribute(
              "aria-label",
              "Hide password"
            );

          } else {

            input.type = "password";

            button.textContent = "👁";

            button.setAttribute(
              "aria-label",
              "Show password"
            );

          }

        }
      );

    });


  // -----------------------------------------
  // LOGIN
  // -----------------------------------------

  loginForm?.addEventListener(
    "submit",
    async e => {

      e.preventDefault();


      const email =
        document
          .getElementById("loginEmail")
          ?.value
          .trim();


      const password =
        document
          .getElementById("loginPassword")
          ?.value || "";


      if (!email || !password) {

        showAuthMessage(
          "loginMessage",
          "Please enter your email and password.",
          "error"
        );

        return;

      }


      const submitButton =
        loginForm.querySelector(
          'button[type="submit"]'
        );


      setButtonLoading(
        submitButton,
        true,
        "Signing In..."
      );


      clearAuthMessage(
        "loginMessage"
      );


      try {

        // -----------------------------------------
        // REMOVE ANY OLD TOKEN BEFORE LOGIN
        // -----------------------------------------

        localStorage.removeItem(
          "stocklyAuthToken"
        );

        localStorage.removeItem(
          "stocklyUser"
        );


        const res =
          await fetch(
            `${API}/api/auth/login`,
            {

              method: "POST",

              headers: {
                "Content-Type":
                  "application/json"
              },

              body:
                JSON.stringify({
                  email,
                  password
                })

            }
          );


        const data =
          await res.json();


        // -----------------------------------------
        // BLOCK PENDING / REJECTED / INVALID LOGIN
        // -----------------------------------------

        if (
          !res.ok ||
          !data.success ||
          !data.token
        ) {

          throw new Error(
            data.message ||
            "Invalid email or password."
          );

        }


        // -----------------------------------------
        // ONLY APPROVED USERS REACH THIS POINT
        // -----------------------------------------

        localStorage.setItem(
          "stocklyAuthToken",
          data.token
        );


        localStorage.setItem(
          "stocklyUser",
          JSON.stringify(data.user)
        );


        localStorage.setItem(
          "stocklyProfileName",
          data.user.name
        );


        localStorage.setItem(
          "stocklyProfileRole",
          data.user.role ||
          "Inventory Manager"
        );


        showAuthenticatedApp();


      } catch (err) {

        console.error(
          "Login error:",
          err
        );


        // Make absolutely sure that a failed
        // login cannot leave an old session active.

        localStorage.removeItem(
          "stocklyAuthToken"
        );

        localStorage.removeItem(
          "stocklyUser"
        );


        showLoggedOutApp();


        showAuthMessage(
          "loginMessage",
          err.message ||
          "Unable to login.",
          "error"
        );

      } finally {

        setButtonLoading(
          submitButton,
          false,
          "Sign In"
        );

      }

    }
  );


  // -----------------------------------------
  // REGISTER
  // -----------------------------------------

  registerForm?.addEventListener(
    "submit",
    async e => {

      e.preventDefault();


      const name =
        document
          .getElementById("registerName")
          ?.value
          .trim();


      const email =
        document
          .getElementById("registerEmail")
          ?.value
          .trim();


      const password =
        document
          .getElementById("registerPassword")
          ?.value || "";


      const confirmPassword =
        document
          .getElementById("registerConfirmPassword")
          ?.value || "";


      if (!name) {

        showAuthMessage(
          "registerMessage",
          "Please enter your full name.",
          "error"
        );

        return;

      }


      if (!email) {

        showAuthMessage(
          "registerMessage",
          "Please enter your email.",
          "error"
        );

        return;

      }


      if (password.length < 6) {

        showAuthMessage(
          "registerMessage",
          "Password must be at least 6 characters.",
          "error"
        );

        return;

      }


      if (password !== confirmPassword) {

        showAuthMessage(
          "registerMessage",
          "Passwords do not match.",
          "error"
        );

        return;

      }


      const submitButton =
        registerForm.querySelector(
          'button[type="submit"]'
        );


      setButtonLoading(
        submitButton,
        true,
        "Creating..."
      );


      clearAuthMessage(
        "registerMessage"
      );


      try {

        const res =
          await fetch(
            `${API}/api/auth/register`,
            {

              method: "POST",

              headers: {
                "Content-Type":
                  "application/json"
              },

              body:
                JSON.stringify({
                  name,
                  email,
                  password
                })

            }
          );


        const data =
          await res.json();


        if (
          !res.ok ||
          !data.success
        ) {

          throw new Error(
            data.message ||
            "Unable to create account."
          );

        }


        // -----------------------------------------
        // IMPORTANT:
        // REGISTRATION MUST NEVER LOG USER IN
        // -----------------------------------------

        localStorage.removeItem(
          "stocklyAuthToken"
        );

        localStorage.removeItem(
          "stocklyUser"
        );

        localStorage.removeItem(
          "stocklyProfileName"
        );

        localStorage.removeItem(
          "stocklyProfileRole"
        );


        registerForm.reset();


        registerContainer?.classList.remove(
          "active"
        );

        loginContainer?.classList.add(
          "active"
        );


        const loginEmail =
          document.getElementById(
            "loginEmail"
          );


        if (loginEmail) {

          loginEmail.value =
            email;

        }


        // -----------------------------------------
        // ACCOUNT IS NOW WAITING FOR ADMIN APPROVAL
        // -----------------------------------------

        showAuthMessage(
          "loginMessage",
          "Account created successfully. Your account is now pending admin approval. You can sign in once the administrator approves your account.",
          "success"
        );


      } catch (err) {

        console.error(
          "Register error:",
          err
        );


        showAuthMessage(
          "registerMessage",
          err.message ||
          "Unable to create account.",
          "error"
        );

      } finally {

        setButtonLoading(
          submitButton,
          false,
          "Create Account"
        );

      }

    }
  );


  // -----------------------------------------
  // RESTORE SESSION
  // -----------------------------------------

  const token =
    localStorage.getItem(
      "stocklyAuthToken"
    );


  const savedUser =
    localStorage.getItem(
      "stocklyUser"
    );


  if (
    token &&
    savedUser
  ) {

    try {

      const user =
        JSON.parse(savedUser);


      // -----------------------------------------
      // ONLY RESTORE A VALID USER SESSION
      // -----------------------------------------

      if (
        user?.email &&
        user?.status !== "pending" &&
        user?.status !== "rejected"
      ) {

        showAuthenticatedApp();

      } else {

        localStorage.removeItem(
          "stocklyAuthToken"
        );

        localStorage.removeItem(
          "stocklyUser"
        );

        showLoggedOutApp();

      }

    } catch {

      localStorage.removeItem(
        "stocklyAuthToken"
      );

      localStorage.removeItem(
        "stocklyUser"
      );

      showLoggedOutApp();

    }

  } else {

    showLoggedOutApp();

  }

}

// =========================================================
// LOAD PRODUCTS
// =========================================================

async function loadProducts() {

  const token =
    localStorage.getItem("stocklyAuthToken");

  if (!token) {
    return;
  }

  showTableLoading(
    "productsBody",
    "Loading products...",
    6
  );

  try {

    const res =
      await fetchWithTimeout(
        `${API}/api/products`,
        {
          method: "GET",

          headers: {
            Authorization:
              `Bearer ${token}`,

            "Content-Type":
              "application/json"
          }
        },
        30000
      );

    console.log(
      "Products response status:",
      res.status
    );

    if (!res.ok) {
      throw new Error(
        `Server error: ${res.status}`
      );
    }

    const data =
      await res.json();

    console.log(
      "Products API response:",
      data
    );

    if (!data.success) {
      throw new Error(
        data.message ||
        "Unable to load products."
      );
    }

    products =
      Array.isArray(data.products)
        ? data.products
        : [];

    // =====================================================
    // REPORT CARDS
    // =====================================================

    updateReportCards();

    // =====================================================
    // PRODUCTS
    // =====================================================

    renderProducts(products);

    // =====================================================
    // DASHBOARD
    // =====================================================

    updateDashboard();

    // =====================================================
    // NOTIFICATIONS
    // =====================================================

    updateNotifications();

    // =====================================================
    // CATEGORY FILTER
    // =====================================================

    setupCategoryFilter();

    // =====================================================
    // CATEGORIES
    // =====================================================

    renderCategories();

    // =====================================================
    // DASHBOARD TRANSACTIONS
    // =====================================================

    await loadDashboardTransactions();

  } catch (err) {

    console.error(
      "Products loading error:",
      err
    );

    products = [];

    updateReportCards();
    renderProducts([]);
    updateDashboard();
    renderCategories();

    showProductLoadingError();

  }

}


// =========================================================
// LOGGED OUT UI
// =========================================================

function showLoggedOutApp() {

  const authScreen =
    document.getElementById("authScreen");

  const appShell =
    document.getElementById("appShell");

  if (authScreen) {
    authScreen.style.display = "flex";
  }

  if (appShell) {
    appShell.style.display = "none";
  }

}


// =========================================================
// LOAD AUTHENTICATED USER
// =========================================================

function loadAuthenticatedUser() {

  const savedUser =
    localStorage.getItem("stocklyUser");

  if (!savedUser) {
    return;
  }

  try {

    const user =
      JSON.parse(savedUser);

    const name =
      user.name ||
      "User";

    const role =
      user.role ||
      "Inventory Manager";

    localStorage.setItem(
      "stocklyProfileName",
      name
    );

    localStorage.setItem(
      "stocklyProfileRole",
      role
    );

    loadSettings();

  } catch (err) {

    console.error(
      "User loading error:",
      err
    );

  }

}


// =========================================================
// AUTH MESSAGE
// =========================================================

function showAuthMessage(
  id,
  message,
  type
) {

  const element =
    document.getElementById(id);

  if (!element) {
    return;
  }

  element.textContent =
    message;

  element.className =
    `auth-message ${type}`;

}


function clearAuthMessage(id) {

  const element =
    document.getElementById(id);

  if (!element) {
    return;
  }

  element.textContent = "";

  element.className =
    "auth-message";

}


function clearAuthMessages() {

  clearAuthMessage("loginMessage");

  clearAuthMessage("registerMessage");

}


// =========================================================
// BUTTON LOADING
// =========================================================

function setButtonLoading(
  button,
  loading,
  loadingText
) {

  if (!button) {
    return;
  }

  if (loading) {

    button.dataset.originalText =
      button.textContent;

    button.disabled = true;

    button.classList.add(
      "is-loading"
    );

    button.innerHTML = `
      <span class="button-spinner"></span>
      ${escapeHtml(loadingText)}
    `;

  } else {

    button.disabled = false;

    button.classList.remove(
      "is-loading"
    );

    button.textContent =
      button.dataset.originalText ||
      loadingText;

    delete button.dataset.originalText;

  }

}


// =========================================================
// TABLE LOADING
// =========================================================

function showTableLoading(
  tbodyId,
  message = "Loading...",
  colspan = 6
) {

  const tbody =
    document.getElementById(tbodyId);

  if (!tbody) {
    return;
  }

  tbody.innerHTML = `
    <tr class="loading-row">
      <td colspan="${colspan}">
        <div class="loading-state">
          <span class="loading-spinner"></span>

          <span>
            ${escapeHtml(message)}
          </span>
        </div>
      </td>
    </tr>
  `;

}


// =========================================================
// FETCH WITH TIMEOUT
// =========================================================

async function fetchWithTimeout(
  url,
  options = {},
  timeout = 30000
) {

  const controller =
    new AbortController();

  const timer =
    setTimeout(
      () => {
        controller.abort();
      },
      timeout
    );

  try {

    return await fetch(
      url,
      {
        ...options,
        signal:
          controller.signal
      }
    );

  } finally {

    clearTimeout(timer);

  }

}


// =========================================================
// NAVIGATION
// =========================================================

function setupNavigation() {

  document
    .querySelectorAll(".nav-item")
    .forEach(button => {

      button.addEventListener(
        "click",
        () => {

          showPage(
            button.dataset.page
          );

        }
      );

    });


  document
    .querySelectorAll("[data-page-link]")
    .forEach(element => {

      element.addEventListener(
        "click",
        event => {

          event.preventDefault();

          showPage(
            element.dataset.pageLink
          );

        }
      );

    });


  document
    .getElementById("addProductBtn")
    ?.addEventListener(
      "click",
      () => {

        showPage("add");

      }
    );


  document
    .getElementById("globalSearch")
    ?.addEventListener(
      "input",
      filterProducts
    );


  document
    .getElementById("productSearch")
    ?.addEventListener(
      "input",
      filterProducts
    );


  document
    .querySelector(
      "#page-products .filters select:nth-of-type(1)"
    )
    ?.addEventListener(
      "change",
      filterProducts
    );


  document
    .querySelector(
      "#page-products .filters select:nth-of-type(2)"
    )
    ?.addEventListener(
      "change",
      filterProducts
    );

}


// =========================================================
// SHOW PAGE
// =========================================================

function showPage(page) {

  document
    .querySelectorAll(".page")
    .forEach(pageElement => {

      pageElement.classList.remove(
        "active-page"
      );

    });


  const targetPage =
    document.getElementById(
      `page-${page}`
    );


  if (targetPage) {

    targetPage.classList.add(
      "active-page"
    );

  }


  document
    .querySelectorAll(".nav-item")
    .forEach(button => {

      button.classList.toggle(
        "active",
        button.dataset.page === page
      );

    });


  // =====================================================
  // TRANSACTIONS
  // =====================================================

  if (page === "transactions") {

    loadTransactions();

  }


  // =====================================================
  // DASHBOARD
  // =====================================================

  if (page === "dashboard") {

    updateDashboard();

    updateDashboardGreeting();

    loadDashboardTransactions();

  }


  // =====================================================
  // CATEGORIES
  // =====================================================

  if (page === "categories") {

    renderCategories();

  }


  // =====================================================
  // REPORTS
  // =====================================================

  if (page === "reports") {

    updateReportCards();

    loadReports();

  }


  // =====================================================
  // SETTINGS
  // =====================================================

  if (page === "settings") {

    loadSettings();

  }

}


// =========================================================
// UPDATE REPORT CARDS
// =========================================================

function updateReportCards() {

  const list =
    Array.isArray(products)
      ? products
      : [];

  let inventoryUnits = 0;

  let lowStockCount = 0;

  let outOfStockCount = 0;

  let inventoryValue = 0;


  list.forEach(product => {

    const quantity =
      Number(product.quantity) || 0;

    const minimum =
      Number(product.minimum) || 0;

    const price =
      Number(product.price) || 0;


    inventoryUnits +=
      quantity;

    inventoryValue +=
      price * quantity;


    if (quantity <= 0) {

      outOfStockCount++;

    } else if (
      quantity <= minimum
    ) {

      lowStockCount++;

    }

  });


  setText(
    "reportProducts",
    list.length
  );

  setText(
    "reportLowStock",
    lowStockCount
  );

  setText(
    "reportOutOfStock",
    outOfStockCount
  );

  setText(
    "reportInventoryUnits",
    inventoryUnits
  );

  setText(
    "reportInventory",
    formatCurrency(
      inventoryValue
    )
  );

}


// =========================================================
// DASHBOARD
// =========================================================

function updateDashboard() {

  const list =
    Array.isArray(products)
      ? products
      : [];

  const total =
    list.length;


  const low =
    list.filter(product => {

      const quantity =
        Number(product.quantity) || 0;

      const minimum =
        Number(product.minimum) || 0;

      return (
        quantity > 0 &&
        quantity <= minimum
      );

    }).length;


  const out =
    list.filter(product => {

      return (
        Number(product.quantity) || 0
      ) === 0;

    }).length;


  const inStock =
    Math.max(
      total - low - out,
      0
    );


  const value =
    list.reduce(
      (sum, product) => {

        return (
          sum +
          (
            Number(product.price) || 0
          ) *
          (
            Number(product.quantity) || 0
          )
        );

      },
      0
    );


  setText(
    "totalProducts",
    total
  );

  setText(
    "lowStock",
    low
  );

  setText(
    "outStock",
    out
  );

  setText(
    "inventoryValue",
    formatCurrency(value)
  );

  setText(
    "reportInventory",
    formatCurrency(value)
  );

  setText(
    "donutTotal",
    total
  );

  setText(
    "inStockCount",
    inStock
  );

  setText(
    "lowStockCount",
    low
  );

  setText(
    "outStockCount",
    out
  );


  const percentage =
    number => {

      return total
        ? `${Math.round(
            number / total * 100
          )}%`
        : "0%";

    };


  setText(
    "inStockPct",
    percentage(inStock)
  );

  setText(
    "lowStockPct",
    percentage(low)
  );

  setText(
    "outStockPct",
    percentage(out)
  );


  const donut =
    document.getElementById(
      "donut"
    );


  if (donut) {

    donut.style.setProperty(
      "--green",
      `${
        total
          ? inStock / total * 100
          : 0
      }%`
    );

  }


  updateLowStockNotice();

}


// =========================================================
// DASHBOARD GREETING
// =========================================================

function updateDashboardGreeting() {

  const dashboardGreeting =
    document.getElementById(
      "dashboardGreeting"
    );

  if (!dashboardGreeting) {
    return;
  }


  const savedName =
    localStorage.getItem(
      "stocklyProfileName"
    );


  const cleanName =
    savedName
      ? savedName.trim()
      : "";


  const firstName =
    cleanName
      ? cleanName.split(/\s+/)[0]
      : "User";


  const hour =
    new Date().getHours();


  let greeting =
    "Good morning";


  if (
    hour >= 12 &&
    hour < 18
  ) {

    greeting =
      "Good afternoon";

  }


  if (hour >= 18) {

    greeting =
      "Good evening";

  }


  dashboardGreeting.textContent =
    `${greeting}, ${firstName}!`;

}


// =========================================================
// DATE & TIME
// =========================================================

function updateDateTime() {

  const currentDate =
    document.getElementById(
      "currentDate"
    );

  const currentTime =
    document.getElementById(
      "currentTime"
    );

  const now =
    new Date();


  if (currentDate) {

    currentDate.textContent =
      now.toLocaleDateString(
        "en-PH",
        {
          weekday: "long",
          month: "long",
          day: "numeric",
          year: "numeric"
        }
      );

  }


  if (currentTime) {

    currentTime.textContent =
      now.toLocaleTimeString(
        "en-PH",
        {
          hour: "numeric",
          minute: "2-digit",
          second: "2-digit",
          hour12: true
        }
      );

  }

}


// =========================================================
// LOW STOCK NOTICE
// =========================================================

function updateLowStockNotice() {

  const enabled =
    localStorage.getItem(
      "stocklyLowStockAlerts"
    ) !== "false";


  if (!enabled) {
    return;
  }


  const lowProducts =
    products.filter(product => {

      const quantity =
        Number(product.quantity) || 0;

      const minimum =
        Number(product.minimum) || 0;

      return (
        quantity > 0 &&
        quantity <= minimum
      );

    });


  if (!lowProducts.length) {
    return;
  }

}


// =========================================================
// DASHBOARD TRANSACTIONS
// =========================================================

async function loadDashboardTransactions() {

  const container =
    document.getElementById(
      "dashboardTransactions"
    );


  if (!container) {
    return;
  }


  container.innerHTML = `
    <div class="loading-state">

      <span class="loading-spinner"></span>

      <span>
        Loading recent transactions...
      </span>

    </div>
  `;


  try {

    const token =
      localStorage.getItem(
        "stocklyAuthToken"
      );


    if (!token) {

      throw new Error(
        "Authentication required."
      );

    }


    const res =
      await fetchWithTimeout(
        `${API}/api/transactions`,
        {
          method: "GET",

          headers: {
            Authorization:
              `Bearer ${token}`
          }
        },
        30000
      );


    if (!res.ok) {

      throw new Error(
        `Server error: ${res.status}`
      );

    }


    const data =
      await res.json();


    if (!data.success) {

      throw new Error(
        data.message ||
        "Unable to load transactions."
      );

    }


    const transactions =
      Array.isArray(data.transactions)
        ? data.transactions
        : [];


    const recent =
      transactions.slice(0, 3);


    if (!recent.length) {

      container.innerHTML = `
        <div>
          No recent transactions.
        </div>
      `;

      return;

    }


    container.innerHTML =
      recent
        .map(transaction => {

          const isStockIn =
            transaction.type ===
            "Stock In";


          const quantity =
            Number(
              transaction.quantity
            ) || 0;


          return `
            <div>

              <span
                class="${
                  isStockIn
                    ? "green-text"
                    : "red-text"
                }"
              >
                ${
                  isStockIn
                    ? "↑"
                    : "↓"
                }
              </span>


              <span>

                ${escapeHtml(
                  transaction.type || ""
                )}

                ·

                ${escapeHtml(
                  transaction.productName || ""
                )}

                <small>
                  ${formatTransactionDate(
                    transaction.createdAt
                  )}
                </small>

              </span>


              <b
                class="${
                  isStockIn
                    ? "green-text"
                    : "red-text"
                }"
              >
                ${
                  isStockIn
                    ? "+"
                    : "-"
                }${quantity} pcs
              </b>

            </div>
          `;

        })
        .join("");


  } catch (err) {

    console.error(
      "Dashboard transactions loading error:",
      err
    );


    container.innerHTML = `
      <div>
        Unable to load recent transactions.
      </div>
    `;

  }

}


// =========================================================
// ADD PRODUCT
// =========================================================

function setupProductForm() {

  const form =
    document.getElementById(
      "productForm"
    );


  if (!form) {
    return;
  }


  form.addEventListener(
    "submit",
    async event => {

      event.preventDefault();


      const formData =
        new FormData(form);


      const name =
        String(
          formData.get("name") || ""
        ).trim();


      const category =
        String(
          formData.get("category") || ""
        ).trim();


      const price =
        Number(
          formData.get("price")
        );


      const quantity =
        Number(
          formData.get("quantity")
        );


      const minimum =
        Number(
          formData.get("minimum")
        );


      if (!name) {

        alert(
          "Please enter the product name."
        );

        return;

      }


      if (!category) {

        alert(
          "Please enter the category."
        );

        return;

      }


      if (
        !Number.isFinite(price) ||
        price < 0
      ) {

        alert(
          "Please enter a valid price."
        );

        return;

      }


      if (
        !Number.isFinite(quantity) ||
        quantity < 0
      ) {

        alert(
          "Please enter a valid quantity."
        );

        return;

      }


      if (
        !Number.isFinite(minimum) ||
        minimum < 0
      ) {

        alert(
          "Please enter a valid minimum stock."
        );

        return;

      }


      const payload = {
        name,
        category,
        price,
        quantity,
        minimum
      };


      try {

        const token =
          localStorage.getItem(
            "stocklyAuthToken"
          );


        const res =
          await fetch(
            `${API}/api/products`,
            {
              method: "POST",

              headers: {
                "Content-Type":
                  "application/json",

                Authorization:
                  `Bearer ${token}`
              },

              body:
                JSON.stringify(payload)
            }
          );


        const data =
          await res.json();


        if (
          !res.ok ||
          !data.success
        ) {

          throw new Error(
            data.message ||
            "Unable to save product."
          );

        }


        alert(
          "Product saved successfully."
        );


        form.reset();


        await loadProducts();

        showPage("products");


      } catch (err) {

        console.error(
          "Add product error:",
          err
        );


        alert(
          err.message ||
          "Unable to save product."
        );

      }

    }
  );

}


// =========================================================
// EDIT PRODUCT
// =========================================================

function setupEditProduct() {

  const form =
    document.getElementById(
      "editProductForm"
    );


  const cancelBtn =
    document.getElementById(
      "cancelEditProduct"
    );


  const closeBtn =
    document.getElementById(
      "closeEditProduct"
    );


  const modal =
    document.getElementById(
      "editProductModal"
    );


  if (!form || !modal) {
    return;
  }


  cancelBtn?.addEventListener(
    "click",
    closeEditProduct
  );


  closeBtn?.addEventListener(
    "click",
    closeEditProduct
  );


  modal.addEventListener(
    "click",
    event => {

      if (event.target === modal) {

        closeEditProduct();

      }

    }
  );


  form.addEventListener(
    "submit",
    async event => {

      event.preventDefault();


      if (!editingProductId) {
        return;
      }


      const formData =
        new FormData(form);


      const name =
        String(
          formData.get("name") || ""
        ).trim();


      const category =
        String(
          formData.get("category") || ""
        ).trim();


      const price =
        Number(
          formData.get("price")
        );


      const quantity =
        Number(
          formData.get("quantity")
        );


      const minimum =
        Number(
          formData.get("minimum")
        );


      if (!name) {

        alert(
          "Please enter the product name."
        );

        return;

      }


      if (!category) {

        alert(
          "Please enter the category."
        );

        return;

      }


      if (
        !Number.isFinite(price) ||
        price < 0
      ) {

        alert(
          "Please enter a valid price."
        );

        return;

      }


      if (
        !Number.isFinite(quantity) ||
        quantity < 0
      ) {

        alert(
          "Please enter a valid quantity."
        );

        return;

      }


      if (
        !Number.isFinite(minimum) ||
        minimum < 0
      ) {

        alert(
          "Please enter a valid minimum stock."
        );

        return;

      }


      const payload = {
        name,
        category,
        price,
        quantity,
        minimum
      };


      try {

        const token =
          localStorage.getItem(
            "stocklyAuthToken"
          );


        const res =
          await fetch(
            `${API}/api/products/${editingProductId}`,
            {
              method: "PUT",

              headers: {
                "Content-Type":
                  "application/json",

                Authorization:
                  `Bearer ${token}`
              },

              body:
                JSON.stringify(payload)
            }
          );


        const data =
          await res.json();


        if (
          !res.ok ||
          !data.success
        ) {

          throw new Error(
            data.message ||
            "Unable to update product."
          );

        }


        alert(
          "Product updated successfully."
        );


        closeEditProduct();

        await loadProducts();

        updateNotifications();


      } catch (err) {

        console.error(
          "Edit product error:",
          err
        );


        alert(
          err.message ||
          "Unable to update product."
        );

      }

    }
  );

}


// =========================================================
// OPEN EDIT
// =========================================================

function openEditProduct(id) {

  const product =
    products.find(
      product =>
        String(product.id) ===
        String(id)
    );


  if (!product) {

    alert(
      "Product not found."
    );

    return;

  }


  editingProductId =
    id;


  const modal =
    document.getElementById(
      "editProductModal"
    );


  const name =
    document.getElementById(
      "editProductName"
    );


  const category =
    document.getElementById(
      "editProductCategory"
    );


  const price =
    document.getElementById(
      "editProductPrice"
    );


  const quantity =
    document.getElementById(
      "editProductQuantity"
    );


  const minimum =
    document.getElementById(
      "editProductMinimum"
    );


  if (!modal) {
    return;
  }


  if (name) {
    name.value =
      product.name || "";
  }


  if (category) {
    category.value =
      product.category || "";
  }


  if (price) {
    price.value =
      product.price ?? "";
  }


  if (quantity) {
    quantity.value =
      product.quantity ?? "";
  }


  if (minimum) {
    minimum.value =
      product.minimum ?? "";
  }


  modal.classList.add("open");

  name?.focus();

}


// =========================================================
// CLOSE EDIT
// =========================================================

function closeEditProduct() {

  const modal =
    document.getElementById(
      "editProductModal"
    );


  const form =
    document.getElementById(
      "editProductForm"
    );


  editingProductId =
    null;


  if (form) {
    form.reset();
  }


  if (modal) {

    modal.classList.remove(
      "open"
    );

  }

}


// =========================================================
// DELETE PRODUCT
// =========================================================

async function deleteProduct(id) {

  const product =
    products.find(
      product =>
        String(product.id) ===
        String(id)
    );


  if (!product) {

    alert(
      "Product not found."
    );

    return;

  }


  const deleteConfirmation =
    localStorage.getItem(
      "stocklyDeleteConfirmation"
    );


  if (
    deleteConfirmation !== "false"
  ) {

    const confirmed =
      confirm(
        `Are you sure you want to delete "${product.name}"?`
      );


    if (!confirmed) {
      return;
    }

  }


  try {

    const token =
      localStorage.getItem(
        "stocklyAuthToken"
      );


    const res =
      await fetch(
        `${API}/api/products/${id}`,
        {
          method: "DELETE",

          headers: {
            Authorization:
              `Bearer ${token}`
          }
        }
      );


    const data =
      await res.json();


    if (
      !res.ok ||
      !data.success
    ) {

      throw new Error(
        data.message ||
        "Unable to delete product."
      );

    }


    alert(
      "Product deleted successfully."
    );


    await loadProducts();


  } catch (err) {

    console.error(
      "Delete product error:",
      err
    );


    alert(
      err.message ||
      "Unable to delete product."
    );

  }

}


// =========================================================
// CATEGORY FILTER
// =========================================================

function setupCategoryFilter() {

  const categorySelect =
    document.querySelector(
      "#page-products .filters select:nth-of-type(1)"
    );


  if (!categorySelect) {
    return;
  }


  const currentValue =
    categorySelect.value;


  const categories =
    [
      ...new Set(
        products
          .map(
            product =>
              String(
                product.category || ""
              ).trim()
          )
          .filter(
            category =>
              category
          )
      )
    ].sort();


  categorySelect.innerHTML = `

    <option value="All Categories">
      All Categories
    </option>

    ${categories
      .map(
        category => `
          <option
            value="${escapeHtml(category)}"
          >
            ${escapeHtml(category)}
          </option>
        `
      )
      .join("")}

  `;


  if (
    categories.includes(
      currentValue
    )
  ) {

    categorySelect.value =
      currentValue;

  } else {

    categorySelect.value =
      "All Categories";

  }

}


// =========================================================
// CATEGORIES
// =========================================================

function renderCategories() {

  const container =
    document.getElementById(
      "categoriesContainer"
    );


  if (!container) {
    return;
  }


  if (!products.length) {

    container.innerHTML = `
      <div class="panel empty-state">
        No categories available yet.
        <br>
        Add a product to create a category.
      </div>
    `;

    return;

  }


  const categoryMap = {};


  products.forEach(product => {

    const category =
      String(
        product.category || ""
      ).trim() ||
      "Uncategorized";


    const categoryKey =
      category.toLowerCase();


    if (!categoryMap[categoryKey]) {

      categoryMap[categoryKey] = {

        name: category,

        products: [],

        units: 0,

        value: 0

      };

    }


    categoryMap[categoryKey]
      .products
      .push(product);


    categoryMap[categoryKey]
      .units +=
      Number(
        product.quantity || 0
      );


    categoryMap[categoryKey]
      .value +=
      (
        Number(
          product.price || 0
        )
      ) *
      (
        Number(
          product.quantity || 0
        )
      );

  });


  const categories =
    Object.values(categoryMap)
      .sort(
        (a, b) =>
          b.units - a.units
      );


  container.innerHTML =
    categories
      .map(
        (category, index) => {

          return `
            <div
              class="panel category-card"
              onclick="toggleCategoryProducts(${index})"
              style="cursor:pointer;"
            >

              <div
                style="
                  display:flex;
                  justify-content:space-between;
                  align-items:center;
                  gap:12px;
                "
              >

                <div>

                  <b>
                    ${escapeHtml(
                      category.name
                    )}
                  </b>

                  <strong
                    style="
                      display:block;
                      margin-top:6px;
                    "
                  >
                    ${category.products.length}
                    ${
                      category.products.length === 1
                        ? "item"
                        : "items"
                    }
                  </strong>

                </div>


                <span
                  style="
                    font-size:18px;
                    opacity:.65;
                  "
                >
                  <i
                    class="fa-solid fa-chevron-down"
                  ></i>
                </span>

              </div>


              <small
                style="
                  display:block;
                  margin-top:10px;
                "
              >
                ${category.units}
                pcs in stock
              </small>


              <small
                style="
                  display:block;
                  margin-top:4px;
                "
              >
                Value:
                ${formatCurrency(
                  category.value
                )}
              </small>


              <div
                id="categoryProducts-${index}"
                class="category-products"
                style="
                  display:none;
                  margin-top:16px;
                  padding-top:14px;
                  border-top:1px solid rgba(0,0,0,.08);
                "
              >

                ${category.products
                  .map(product => {

                    const quantity =
                      Number(
                        product.quantity || 0
                      );


                    return `
                      <div
                        style="
                          display:flex;
                          justify-content:space-between;
                          align-items:center;
                          gap:12px;
                          padding:10px 0;
                          border-bottom:1px solid rgba(0,0,0,.06);
                        "
                      >

                        <div>

                          <strong>
                            ${escapeHtml(
                              product.name || ""
                            )}
                          </strong>

                          <small
                            style="
                              display:block;
                              margin-top:3px;
                              opacity:.7;
                            "
                          >
                            ${formatCurrency(
                              Number(
                                product.price || 0
                              )
                            )}
                          </small>

                        </div>


                        <strong>
                          ${quantity} pcs
                        </strong>

                      </div>
                    `;

                  })
                  .join("")}

              </div>

            </div>
          `;

        }
      )
      .join("");

}


// =========================================================
// TOGGLE CATEGORY PRODUCTS
// =========================================================

function toggleCategoryProducts(index) {

  const productsContainer =
    document.getElementById(
      `categoryProducts-${index}`
    );


  if (!productsContainer) {
    return;
  }


  const card =
    productsContainer.closest(
      ".category-card"
    );


  const icon =
    card?.querySelector(
      ".fa-chevron-down, .fa-chevron-up"
    );


  const isHidden =
    productsContainer.style.display ===
    "none";


  productsContainer.style.display =
    isHidden
      ? "block"
      : "none";


  if (icon) {

    icon.classList.toggle(
      "fa-chevron-down",
      !isHidden
    );

    icon.classList.toggle(
      "fa-chevron-up",
      isHidden
    );

  }

}


// =========================================================
// SEARCH + FILTER
// =========================================================

function filterProducts() {

  const globalSearch =
    document.getElementById(
      "globalSearch"
    );


  const productSearch =
    document.getElementById(
      "productSearch"
    );


  const categorySelect =
    document.querySelector(
      "#page-products .filters select:nth-of-type(1)"
    );


  const statusSelect =
    document.querySelector(
      "#page-products .filters select:nth-of-type(2)"
    );


  const globalTerm =
    globalSearch?.value
      .trim()
      .toLowerCase() || "";


  const productTerm =
    productSearch?.value
      .trim()
      .toLowerCase() || "";


  const category =
    categorySelect?.value ||
    "All Categories";


  const status =
    statusSelect?.value ||
    "All Status";


  const filtered =
    products.filter(product => {

      const name =
        String(
          product.name || ""
        )
        .trim()
        .toLowerCase();


      const productCategory =
        String(
          product.category || ""
        )
        .trim()
        .toLowerCase();


      const matchesGlobalSearch =
        !globalTerm ||
        name.includes(globalTerm) ||
        productCategory.includes(globalTerm);


      const matchesProductSearch =
        !productTerm ||
        name.includes(productTerm) ||
        productCategory.includes(productTerm);


      const matchesCategory =
        category === "All Categories" ||
        product.category === category;


      const quantity =
        Number(
          product.quantity || 0
        );


      const minimum =
        Number(
          product.minimum || 0
        );


      let productStatus =
        "In Stock";


      if (quantity === 0) {

        productStatus =
          "Out of Stock";

      } else if (
        quantity <= minimum
      ) {

        productStatus =
          "Low Stock";

      }


      const matchesStatus =
        status === "All Status" ||
        status === "All" ||
        productStatus === status;


      return (
        matchesGlobalSearch &&
        matchesProductSearch &&
        matchesCategory &&
        matchesStatus
      );

    });


  renderProducts(filtered);

}


// =========================================================
// TRANSACTION FILTERS
// =========================================================

function setupTransactionFilters() {

  const typeFilter =
    document.getElementById(
      "transactionTypeFilter"
    );


  const startDateFilter =
    document.getElementById(
      "transactionStartDate"
    );


  const endDateFilter =
    document.getElementById(
      "transactionEndDate"
    );


  typeFilter?.addEventListener(
    "change",
    renderFilteredTransactions
  );


  startDateFilter?.addEventListener(
    "change",
    renderFilteredTransactions
  );


  endDateFilter?.addEventListener(
    "change",
    renderFilteredTransactions
  );

}


// =========================================================
// FILTER TRANSACTIONS
// =========================================================

function renderFilteredTransactions() {

  const typeFilter =
    document.getElementById(
      "transactionTypeFilter"
    );


  const startDateFilter =
    document.getElementById(
      "transactionStartDate"
    );


  const endDateFilter =
    document.getElementById(
      "transactionEndDate"
    );


  const selectedType =
    typeFilter?.value ||
    "All Types";


  const startDateValue =
    startDateFilter?.value ||
    "";


  const endDateValue =
    endDateFilter?.value ||
    "";


  if (
    startDateValue &&
    endDateValue &&
    startDateValue > endDateValue
  ) {

    filteredTransactions = [];


    const body =
      document.getElementById(
        "transactionsBody"
      );


    if (body) {

      body.innerHTML = `
        <tr>

          <td
            colspan="7"
            class="empty-table"
          >
            Start date cannot be after end date.
          </td>

        </tr>
      `;

    }

    return;

  }


  const startDate =
    startDateValue
      ? new Date(
          `${startDateValue}T00:00:00`
        )
      : null;


  const endDate =
    endDateValue
      ? new Date(
          `${endDateValue}T23:59:59.999`
        )
      : null;


  const filtered =
    allTransactions.filter(
      transaction => {

        if (
          selectedType !== "All Types" &&
          transaction.type !== selectedType
        ) {

          return false;

        }


        const transactionDate =
          getTransactionDate(
            transaction.createdAt
          );


        if (!startDate && !endDate) {
          return true;
        }


        if (!transactionDate) {
          return false;
        }


        if (
          startDate &&
          transactionDate < startDate
        ) {

          return false;

        }


        if (
          endDate &&
          transactionDate > endDate
        ) {

          return false;

        }


        return true;

      }
    );


  filteredTransactions =
    filtered;


  renderTransactions(filtered);

}


// =========================================================
// GET TRANSACTION DATE
// =========================================================

function getTransactionDate(value) {

  try {

    if (!value) {
      return null;
    }


    if (
      typeof value === "object" &&
      value.seconds !== undefined
    ) {

      return new Date(
        Number(value.seconds) * 1000
      );

    }


    if (
      typeof value === "object" &&
      value._seconds !== undefined
    ) {

      return new Date(
        Number(value._seconds) * 1000
      );

    }


    const date =
      new Date(value);


    if (
      Number.isNaN(
        date.getTime()
      )
    ) {

      return null;

    }


    return date;


  } catch {

    return null;

  }

}


// =========================================================
// LOAD TRANSACTIONS
// =========================================================

async function loadTransactions() {

  const body =
    document.getElementById(
      "transactionsBody"
    );


  if (!body) {
    return;
  }


  showTableLoading(
    "transactionsBody",
    "Loading transactions...",
    7
  );


  try {

    const token =
      localStorage.getItem(
        "stocklyAuthToken"
      );


    if (!token) {

      throw new Error(
        "Authentication required."
      );

    }


    const res =
      await fetchWithTimeout(
        `${API}/api/transactions`,
        {
          method: "GET",

          headers: {
            Authorization:
              `Bearer ${token}`
          }
        },
        30000
      );


    if (!res.ok) {

      throw new Error(
        `Server error: ${res.status}`
      );

    }


    const data =
      await res.json();


    if (!data.success) {

      throw new Error(
        data.message ||
        "Unable to load transactions."
      );

    }


    allTransactions =
      Array.isArray(data.transactions)
        ? data.transactions
        : [];


    renderFilteredTransactions();


  } catch (err) {

    console.error(
      "Transactions loading error:",
      err
    );


    allTransactions = [];

    filteredTransactions = [];


    body.innerHTML = `
      <tr>

        <td
          colspan="7"
          class="empty-table"
        >
          Unable to load transactions.
          Please try again.
        </td>

      </tr>
    `;

  }

}
// =========================================================
// RENDER TRANSACTIONS
// =========================================================

function renderTransactions(transactions) {

  const body =
    document.getElementById(
      "transactionsBody"
    );


  if (!body) {
    return;
  }


  if (!transactions.length) {

    body.innerHTML = `

      <tr>

        <td
          colspan="7"
          class="empty-table"
        >
          No transactions available.
        </td>

      </tr>

    `;

    return;

  }


  body.innerHTML =
    transactions
      .map(
        transaction => {

          const isStockIn =
            transaction.type === "Stock In";


          return `

            <tr>

              <td>
                ${formatTransactionDate(
                  transaction.createdAt
                )}
              </td>

              <td>

                <span
                  class="tag ${
                    isStockIn
                      ? "green"
                      : "red"
                  }"
                >
                  ${escapeHtml(
                    transaction.type || ""
                  )}
                </span>

              </td>

              <td>
                ${escapeHtml(
                  transaction.productName || ""
                )}
              </td>

              <td
                class="${
                  isStockIn
                    ? "green-text"
                    : "red-text"
                }"
              >

                ${
                  isStockIn
                    ? "+"
                    : "-"
                }${Number(
                  transaction.quantity || 0
                )}

              </td>

              <td>
                ${Number(
                  transaction.previousStock || 0
                )}
              </td>

              <td>
                ${Number(
                  transaction.newStock || 0
                )}
              </td>

              <td>
                ${escapeHtml(
                  transaction.remarks || ""
                )}
              </td>

            </tr>

          `;

        }
      )
      .join("");

}


// =========================================================
// REPORTS
// =========================================================

async function loadReports() {

  // Always update product-based cards first.
  // This makes the report cards appear even
  // before transaction data finishes loading.

  updateReportCards();


  try {

    const token =
      localStorage.getItem(
        "stocklyAuthToken"
      );


    if (!token) {

      throw new Error(
        "Authentication required."
      );

    }


    const res =
      await fetchWithTimeout(
        `${API}/api/transactions`,
        {
          method: "GET",

          headers: {
            Authorization:
              `Bearer ${token}`
          }
        },
        30000
      );


    if (!res.ok) {

      throw new Error(
        `Server error: ${res.status}`
      );

    }


    const data =
      await res.json();


    if (
      !data.success
    ) {

      throw new Error(
        data.message ||
        "Unable to load report data."
      );

    }


    const transactions =
      Array.isArray(
        data.transactions
      )
        ? data.transactions
        : [];


    // =====================================================
    // REPORT SUMMARY
    // =====================================================

    updateReportSummary(
      transactions
    );


    // =====================================================
    // STOCK MOVEMENT
    // =====================================================

    renderStockMovement(
      transactions
    );


    // =====================================================
    // TOP CATEGORY
    // =====================================================

    renderTopCategories();


    // =====================================================
    // CATEGORY SUMMARY
    // =====================================================

    renderCategorySummary();


  } catch (err) {

    console.error(
      "Reports loading error:",
      err
    );


    // Keep product-based cards working
    updateReportCards();


    // Transaction-based values
    setText(
      "reportStockIn",
      "0 pcs"
    );


    setText(
      "reportStockOut",
      "0 pcs"
    );


    // Stock movement error
    const chart =
      document.getElementById(
        "stockMovementChart"
      );


    if (chart) {

      chart.innerHTML = `
        <div>
          Unable to load stock movement.
        </div>
      `;

    }


    // Top categories fallback
    const categoryChart =
      document.getElementById(
        "topCategoriesChart"
      );


    if (categoryChart) {

      categoryChart.innerHTML = `
        <span>0</span>
        <small>Total Products</small>
      `;

    }


    // Category summary fallback
    const categorySummary =
      document.getElementById(
        "reportCategories"
      );


    if (categorySummary) {

      categorySummary.innerHTML = `
        <div>
          Unable to load category report.
        </div>
      `;

    }

  }

}

// =========================================================
// REPORT SUMMARY
// =========================================================

function updateReportSummary(
  transactions
) {

  const safeTransactions =
    Array.isArray(
      transactions
    )
      ? transactions
      : [];


  const stockIn =
    safeTransactions
      .filter(
        transaction =>
          transaction.type ===
          "Stock In"
      )
      .reduce(
        (
          total,
          transaction
        ) => {

          return (
            total +
            Number(
              transaction.quantity || 0
            )
          );

        },
        0
      );


  const stockOut =
    safeTransactions
      .filter(
        transaction =>
          transaction.type ===
          "Stock Out"
      )
      .reduce(
        (
          total,
          transaction
        ) => {

          return (
            total +
            Number(
              transaction.quantity || 0
            )
          );

        },
        0
      );


  // =====================================================
  // TRANSACTION-BASED REPORT CARDS
  // =====================================================

  setText(
    "reportStockIn",
    `${stockIn} pcs`
  );


  setText(
    "reportStockOut",
    `${stockOut} pcs`
  );


  // Product-based cards remain controlled
  // by updateReportCards().
  updateReportCards();

}

    // -----------------------------------------
    // UPDATE REPORT CARDS
    // -----------------------------------------

    updateReportCards();


   

// =========================================================
// STOCK MOVEMENT
// =========================================================

function renderStockMovement(
  transactions
) {

  const chart =
    document.getElementById(
      "stockMovementChart"
    );


  if (!chart) {
    return;
  }


  const safeTransactions =
    Array.isArray(transactions)
      ? transactions
      : [];


  const stockIn =
    safeTransactions
      .filter(
        transaction =>
          transaction.type === "Stock In"
      )
      .reduce(
        (
          total,
          transaction
        ) =>
          total +
          Number(
            transaction.quantity || 0
          ),
        0
      );


  const stockOut =
    safeTransactions
      .filter(
        transaction =>
          transaction.type === "Stock Out"
      )
      .reduce(
        (
          total,
          transaction
        ) =>
          total +
          Number(
            transaction.quantity || 0
          ),
        0
      );


  const max =
    Math.max(
      stockIn,
      stockOut,
      1
    );


  const inHeight =
    Math.max(
      8,
      Math.round(
        stockIn / max * 100
      )
    );


  const outHeight =
    Math.max(
      8,
      Math.round(
        stockOut / max * 100
      )
    );


  chart.innerHTML = `

    <div
      style="
        display:flex;
        align-items:flex-end;
        justify-content:center;
        gap:40px;
        height:180px;
        padding:20px 10px 10px;
      "
    >

      <div
        style="
          display:flex;
          flex-direction:column;
          align-items:center;
          justify-content:flex-end;
          height:100%;
        "
      >

        <b>
          ${stockIn}
        </b>

        <i
          style="
            display:block;
            width:55px;
            height:${inHeight}%;
            min-height:15px;
            border-radius:8px 8px 0 0;
            background:#35b889;
          "
        ></i>

        <small>
          Stock In
        </small>

      </div>


      <div
        style="
          display:flex;
          flex-direction:column;
          align-items:center;
          justify-content:flex-end;
          height:100%;
        "
      >

        <b>
          ${stockOut}
        </b>

        <i
          style="
            display:block;
            width:55px;
            height:${outHeight}%;
            min-height:15px;
            border-radius:8px 8px 0 0;
            background:#e86a8b;
          "
        ></i>

        <small>
          Stock Out
        </small>

      </div>

    </div>

  `;

}


// =========================================================
// TOP CATEGORIES
// =========================================================

function renderTopCategories() {

  const chart =
    document.getElementById(
      "topCategoriesChart"
    );


  if (!chart) {
    return;
  }


  const categoryMap = {};


  products.forEach(product => {

    const category =
      String(
        product.category ||
        "Uncategorized"
      ).trim();


    categoryMap[category] =
      (
        categoryMap[category] ||
        0
      ) +
      Number(
        product.quantity || 0
      );

  });


  const categories =
    Object.entries(
      categoryMap
    )
      .sort(
        (
          a,
          b
        ) =>
          b[1] -
          a[1]
      );


  const totalProducts =
    products.length;


  if (!categories.length) {

    chart.innerHTML = `
      <span>0</span>
      <small>Total Products</small>
    `;

    return;

  }


  const topCategory =
    categories[0][0];


  const topQuantity =
    categories[0][1];


  chart.innerHTML = `

    <span>
      ${topQuantity}
    </span>

    <small>
      Top:
      ${escapeHtml(
        topCategory
      )}
    </small>

    <small>
      ${totalProducts} products
    </small>

  `;

}


// =========================================================
// CATEGORY SUMMARY
// =========================================================

function renderCategorySummary() {

  const container =
    document.getElementById(
      "reportCategories"
    );


  if (!container) {
    return;
  }


  const categoryMap = {};


  products.forEach(product => {

    const category =
      String(
        product.category ||
        "Uncategorized"
      ).trim();


    if (!categoryMap[category]) {

      categoryMap[category] = {
        products: 0,
        units: 0,
        value: 0
      };

    }


    categoryMap[category].products +=
      1;


    categoryMap[category].units +=
      Number(
        product.quantity || 0
      );


    categoryMap[category].value +=
      Number(
        product.price || 0
      ) *
      Number(
        product.quantity || 0
      );

  });


  const categories =
    Object.entries(
      categoryMap
    )
      .sort(
        (
          a,
          b
        ) =>
          b[1].units -
          a[1].units
      );


  if (!categories.length) {

    container.innerHTML = `
      <div>
        No categories available.
      </div>
    `;

    return;

  }


  container.innerHTML =
    categories
      .map(
        (
          [
            category,
            data
          ]
        ) => `

          <div
            style="
              display:flex;
              align-items:center;
              justify-content:space-between;
              gap:20px;
              padding:14px 0;
              border-bottom:1px solid #e7ebf2;
            "
          >

            <div>

              <b>
                ${escapeHtml(
                  category
                )}
              </b>

              <small
                style="
                  display:block;
                  margin-top:4px;
                "
              >
                ${data.products}
                product${
                  data.products === 1
                    ? ""
                    : "s"
                }
                ·
                ${data.units} pcs
              </small>

            </div>

            <strong>
              ${formatCurrency(
                data.value
              )}
            </strong>

          </div>

        `
      )
      .join("");

}


// =========================================================
// REPORT EXPORT SETUP
// =========================================================

function setupReportExport() {

  const exportReportBtn =
    document.getElementById("exportReportBtn");

  if (!exportReportBtn) {
    return;
  }

  exportReportBtn.addEventListener(
    "click",
    showReportExportMenu
  );
}


// =========================================================
// REPORT EXPORT MENU
// =========================================================

function showReportExportMenu() {

  const existingMenu =
    document.getElementById("reportExportMenu");

  if (existingMenu) {
    existingMenu.remove();
    return;
  }

  const menu =
    document.createElement("div");

  menu.id = "reportExportMenu";

  menu.innerHTML = `
    <button type="button" data-export="print">
      🖨️ Print Report
    </button>

    <button type="button" data-export="excel">
      📊 Export to Excel
    </button>

    <button type="button" data-export="json">
      📄 Export JSON
    </button>
  `;

  menu.style.position = "fixed";
  menu.style.zIndex = "9999";
  menu.style.background = "var(--card-bg, #ffffff)";
  menu.style.border = "1px solid var(--border-color, #ddd)";
  menu.style.borderRadius = "12px";
  menu.style.padding = "8px";
  menu.style.boxShadow = "0 10px 30px rgba(0,0,0,0.15)";

  const button =
    document.getElementById("exportReportBtn");

  const rect =
    button.getBoundingClientRect();

  menu.style.top =
    `${rect.bottom + 8}px`;

  menu.style.right =
    `${window.innerWidth - rect.right}px`;

  document.body.appendChild(menu);


  menu.querySelectorAll("button")
    .forEach(item => {

      item.style.display = "block";
      item.style.width = "100%";
      item.style.padding = "10px 14px";
      item.style.border = "none";
      item.style.background = "transparent";
      item.style.cursor = "pointer";
      item.style.textAlign = "left";
      item.style.borderRadius = "8px";
      item.style.fontSize = "14px";

      item.addEventListener(
        "mouseenter",
        () => {
          item.style.background =
            "rgba(91,111,216,0.10)";
        }
      );

      item.addEventListener(
        "mouseleave",
        () => {
          item.style.background =
            "transparent";
        }
      );

      item.addEventListener(
        "click",
        () => {

          const type =
            item.dataset.export;

          menu.remove();

          if (type === "print") {
            printReport();
          }

          if (type === "excel") {
            exportReportExcel();
          }

          if (type === "json") {
            exportReportJSON();
          }

        }
      );

    });


  setTimeout(() => {

    document.addEventListener(
      "click",
      function closeMenu(event) {

        if (
          !menu.contains(event.target) &&
          event.target !== button
        ) {

          menu.remove();

          document.removeEventListener(
            "click",
            closeMenu
          );

        }

      }
    );

  }, 0);
}


// =========================================================
// GET REPORT DATA
// =========================================================

function getReportData() {

  const list =
    Array.isArray(products)
      ? products
      : [];

  let inventoryUnits = 0;
  let inventoryValue = 0;
  let lowStock = 0;
  let outOfStock = 0;

  list.forEach(product => {

    const quantity =
      Number(product.quantity || 0);

    const minimum =
      Number(product.minimum || 0);

    const price =
      Number(product.price || 0);

    inventoryUnits += quantity;

    inventoryValue +=
      price * quantity;

    if (quantity <= 0) {

      outOfStock++;

    } else if (quantity <= minimum) {

      lowStock++;

    }

  });


  return {
    generatedAt: new Date(),

    totalProducts: list.length,

    inventoryUnits,

    inventoryValue,

    lowStock,

    outOfStock,

    products: list
  };

}


// =========================================================
// PRINT REPORT
// =========================================================

function printReport() {

  const report =
    getReportData();

  const printWindow =
    window.open(
      "",
      "_blank",
      "width=1000,height=800"
    );

  if (!printWindow) {

    alert(
      "Unable to open print window. Please allow pop-ups for Stockly."
    );

    return;
  }


  const rows =
    report.products
      .map(product => {

        const quantity =
          Number(product.quantity || 0);

        const minimum =
          Number(product.minimum || 0);

        let status =
          "In Stock";

        if (quantity <= 0) {

          status =
            "Out of Stock";

        } else if (quantity <= minimum) {

          status =
            "Low Stock";

        }

        return `
          <tr>
            <td>${escapeHtml(product.name || "")}</td>
            <td>${escapeHtml(product.category || "")}</td>
            <td>₱${Number(product.price || 0).toLocaleString(
              "en-PH",
              {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
              }
            )}</td>
            <td>${quantity}</td>
            <td>${minimum}</td>
            <td>${status}</td>
          </tr>
        `;

      })
      .join("");


  printWindow.document.write(`
    <!DOCTYPE html>

    <html>

    <head>

      <title>Stockly Inventory Report</title>

      <style>

        body {
          font-family: Arial, sans-serif;
          padding: 35px;
          color: #222;
        }

        h1 {
          margin-bottom: 5px;
        }

        .generated {
          color: #666;
          margin-bottom: 25px;
        }

        .summary {
          display: grid;
          grid-template-columns:
            repeat(5, 1fr);
          gap: 12px;
          margin-bottom: 30px;
        }

        .summary-card {
          border: 1px solid #ddd;
          padding: 14px;
          border-radius: 8px;
        }

        .summary-card strong {
          display: block;
          font-size: 20px;
          margin-top: 5px;
        }

        table {
          width: 100%;
          border-collapse: collapse;
        }

        th,
        td {
          border: 1px solid #ddd;
          padding: 9px;
          text-align: left;
        }

        th {
          background: #f4f4f4;
        }

        @media print {

          body {
            padding: 15px;
          }

          .summary {
            grid-template-columns:
              repeat(5, 1fr);
          }

        }

      </style>

    </head>

    <body>

      <h1>Stockly Inventory Report</h1>

      <div class="generated">
        Generated:
        ${report.generatedAt.toLocaleString()}
      </div>

      <div class="summary">

        <div class="summary-card">
          Total Products
          <strong>${report.totalProducts}</strong>
        </div>

        <div class="summary-card">
          Inventory Units
          <strong>${report.inventoryUnits}</strong>
        </div>

        <div class="summary-card">
          Inventory Value
          <strong>
            ₱${report.inventoryValue.toLocaleString(
              "en-PH",
              {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
              }
            )}
          </strong>
        </div>

        <div class="summary-card">
          Low Stock
          <strong>${report.lowStock}</strong>
        </div>

        <div class="summary-card">
          Out of Stock
          <strong>${report.outOfStock}</strong>
        </div>

      </div>

      <table>

        <thead>

          <tr>
            <th>Product</th>
            <th>Category</th>
            <th>Price</th>
            <th>Quantity</th>
            <th>Minimum</th>
            <th>Status</th>
          </tr>

        </thead>

        <tbody>

          ${rows}

        </tbody>

      </table>

      <script>

        window.onload = function() {

          window.print();

        };

      <\/script>

    </body>

    </html>
  `);

  printWindow.document.close();
}


// =========================================================
// EXPORT TO EXCEL
// =========================================================

function exportReportExcel() {

  const report =
    getReportData();

  const rows = [
    [
      "Product",
      "Category",
      "Price",
      "Quantity",
      "Minimum Stock",
      "Status"
    ]
  ];


  report.products.forEach(product => {

    const quantity =
      Number(product.quantity || 0);

    const minimum =
      Number(product.minimum || 0);

    let status =
      "In Stock";

    if (quantity <= 0) {

      status =
        "Out of Stock";

    } else if (quantity <= minimum) {

      status =
        "Low Stock";

    }


    rows.push([
      product.name || "",
      product.category || "",
      Number(product.price || 0),
      quantity,
      minimum,
      status
    ]);

  });


  const csv =
    rows
      .map(row =>
        row
          .map(value => {

            const text =
              String(value ?? "");

            return `"${text.replace(
              /"/g,
              '""'
            )}"`;

          })
          .join(",")
      )
      .join("\r\n");


  const blob =
    new Blob(
      [
        "\uFEFF" + csv
      ],
      {
        type:
          "text/csv;charset=utf-8;"
      }
    );


  const url =
    URL.createObjectURL(blob);


  const link =
    document.createElement("a");


  const date =
    new Date()
      .toISOString()
      .split("T")[0];


  link.href = url;

  link.download =
    `stockly-inventory-report-${date}.csv`;


  document.body.appendChild(link);

  link.click();

  document.body.removeChild(link);

  URL.revokeObjectURL(url);


  alert(
    "Inventory report exported successfully. You can open the CSV file in Microsoft Excel."
  );
}


// =========================================================
// EXPORT JSON
// =========================================================

function exportReportJSON() {

  const report =
    getReportData();


  const json =
    JSON.stringify(
      report,
      null,
      2
    );


  const blob =
    new Blob(
      [json],
      {
        type:
          "application/json"
      }
    );


  const url =
    URL.createObjectURL(blob);


  const link =
    document.createElement("a");


  const date =
    new Date()
      .toISOString()
      .split("T")[0];


  link.href = url;

  link.download =
    `stockly-report-${date}.json`;


  document.body.appendChild(link);

  link.click();

  document.body.removeChild(link);

  URL.revokeObjectURL(url);
}
// =========================================================
// SETTINGS
// =========================================================

function setupSettings() {

  const tabs =
    document.querySelectorAll(
      ".settings-tab"
    );


  tabs.forEach(
    tab => {

      tab.addEventListener(
        "click",
        () => {

          const target =
            tab.dataset.settingsTab;


          tabs.forEach(
            item => {

              item.classList.remove(
                "active"
              );

            }
          );


          tab.classList.add(
            "active"
          );


          document
            .querySelectorAll(
              ".settings-section"
            )
            .forEach(
              section => {

                section.classList.remove(
                  "active"
                );

              }
            );


          const section =
            document.getElementById(
              `settings-${target}`
            );


          if (section) {

            section.classList.add(
              "active"
            );

          }


          if (
            target === "users"
          ) {

            loadUsers();

          }

        }
      );

    }
  );


  // =====================================================
  // PROFILE
  // =====================================================

  document
    .getElementById(
      "editProfileBtn"
    )
    ?.addEventListener(
      "click",
      () => {

        const input =
          document.getElementById(
            "settingsFullName"
          );


        input?.focus();

        input?.select();

      }
    );


  document
    .getElementById(
      "saveProfileBtn"
    )
    ?.addEventListener(
      "click",
      saveProfile
    );


  document
    .getElementById(
      "cancelProfileBtn"
    )
    ?.addEventListener(
      "click",
      loadSettings
    );


  // =====================================================
  // PASSWORD
  // =====================================================

  document
    .getElementById(
      "changePasswordBtn"
    )
    ?.addEventListener(
      "click",
      changePassword
    );


  // =====================================================
  // USERS
  // =====================================================

  document
    .getElementById(
      "refreshUsersBtn"
    )
    ?.addEventListener(
      "click",
      loadUsers
    );


  // =====================================================
  // SYSTEM SETTINGS
  // =====================================================

  document
    .getElementById(
      "saveSystemSettingsBtn"
    )
    ?.addEventListener(
      "click",
      saveSystemSettings
    );


  // =====================================================
  // BACKUP
  // =====================================================

  document
    .getElementById(
      "backupDataBtn"
    )
    ?.addEventListener(
      "click",
      backupData
    );


  // =====================================================
  // LOGOUT BUTTON
  // =====================================================

  const settingsSystem =
    document.getElementById(
      "settings-system"
    );


  if (
    settingsSystem &&
    !document.getElementById(
      "logoutBtn"
    )
  ) {

    const logoutButton =
      document.createElement(
        "button"
      );


    logoutButton.id =
      "logoutBtn";


    logoutButton.type =
      "button";


    logoutButton.className =
      "secondary";


    logoutButton.textContent =
      "Log Out";


    logoutButton.style.marginTop =
      "20px";


    logoutButton.addEventListener(
      "click",
      () => {

        const confirmed =
          confirm(
            "Are you sure you want to log out?"
          );


        if (confirmed) {

          logout();

        }

      }
    );


    settingsSystem.appendChild(
      logoutButton
    );

  }


  loadSettings();

}



 // =========================================================
// USER MANAGEMENT
// =========================================================

async function loadUsers() {

  const tableBody =
    document.getElementById(
      "usersTableBody"
    );


  if (!tableBody) {
    return;
  }


  tableBody.innerHTML = `

    <tr>

      <td
        colspan="5"
        class="empty-table"
      >
        Loading users...
      </td>

    </tr>

  `;


  try {

    const token =
      localStorage.getItem(
        "stocklyAuthToken"
      );


    if (!token) {

      throw new Error(
        "You are not logged in."
      );

    }


    const response =
      await fetchWithTimeout(
        `${API}/api/admin/users`,
        {
          method: "GET",

          headers: {
            Authorization:
              `Bearer ${token}`
          }
        },
        30000
      );


    const data =
      await response.json();


    if (
      !response.ok ||
      !data.success
    ) {

      throw new Error(
        data.message ||
        "Unable to load users."
      );

    }


    const users =
      Array.isArray(
        data.users
      )
        ? data.users
        : [];


    updateUserCounts(
      users
    );


    renderUsers(
      users
    );


  } catch (error) {

    console.error(
      "Load users error:",
      error
    );


    tableBody.innerHTML = `

      <tr>

        <td
          colspan="5"
          class="empty-table"
        >
          ${escapeHtml(
            error.message ||
            "Unable to load users."
          )}
        </td>

      </tr>

    `;

  }

}

// =========================================================
// UPDATE USER COUNTS
// =========================================================

function updateUserCounts(
  users
) {

  const total =
    users.length;


  const pending =
    users.filter(
      user =>
        String(
          user.status || ""
        ).toLowerCase() ===
        "pending"
    ).length;


  const approved =
    users.filter(
      user =>
        String(
          user.status || ""
        ).toLowerCase() ===
        "approved"
    ).length;


  const rejected =
    users.filter(
      user =>
        String(
          user.status || ""
        ).toLowerCase() ===
        "rejected"
    ).length;


  setText(
    "totalUsersCount",
    total
  );


  setText(
    "pendingUsersCount",
    pending
  );


  setText(
    "approvedUsersCount",
    approved
  );


  setText(
    "rejectedUsersCount",
    rejected
  );

}


// =========================================================
// RENDER USERS
// =========================================================

function renderUsers(
  users
) {

  const tableBody =
    document.getElementById(
      "usersTableBody"
    );


  if (!tableBody) {
    return;
  }


  if (
    !Array.isArray(users) ||
    users.length === 0
  ) {

    tableBody.innerHTML = `

      <tr>

        <td
          colspan="5"
          class="empty-table"
        >
          No registered users found.
        </td>

      </tr>

    `;

    return;

  }


  tableBody.innerHTML =
    users
      .map(
        user => {

          const name =
            user.name ||
            "Unnamed User";


          const email =
            user.email ||
            "No email";


          const role =
            user.role === "admin"
              ? "Administrator"
              : "Inventory User";


          const status =
            String(
              user.status ||
              "approved"
            ).toLowerCase();


          const isAdmin =
            user.role === "admin";


          let statusClass =
            "user-status";


          if (
            status === "approved"
          ) {

            statusClass +=
              " approved";

          } else if (
            status === "pending"
          ) {

            statusClass +=
              " pending";

          } else if (
            status === "rejected"
          ) {

            statusClass +=
              " rejected";

          }


          // -----------------------------------------
          // ACTION BUTTONS
          // -----------------------------------------

          let actionHtml = "";


          if (isAdmin) {

            actionHtml = `

              <span
                class="user-admin-label"
              >
                Admin Account
              </span>

            `;

          } else if (
            status === "pending"
          ) {

            actionHtml = `

              <div
                class="user-actions"
              >

                <button
                  type="button"
                  class="primary user-action-btn"
                  onclick="updateUserStatus('${user.id}', 'approved')"
                >
                  ✓ Approve
                </button>


                <button
                  type="button"
                  class="secondary user-action-btn danger-action"
                  onclick="updateUserStatus('${user.id}', 'rejected')"
                >
                  ✕ Reject
                </button>

              </div>

            `;

          } else if (
            status === "approved"
          ) {

            actionHtml = `

              <div
                class="user-actions"
              >

                <button
                  type="button"
                  class="secondary user-action-btn danger-action"
                  onclick="updateUserStatus('${user.id}', 'rejected')"
                >
                  Reject
                </button>

              </div>

            `;

          } else if (
            status === "rejected"
          ) {

            actionHtml = `

              <div
                class="user-actions"
              >

                <button
                  type="button"
                  class="primary user-action-btn"
                  onclick="updateUserStatus('${user.id}', 'approved')"
                >
                  ✓ Approve
                </button>

              </div>

            `;

          }


          return `

            <tr>

              <td>

                <div
                  class="user-table-name"
                >

                  <div
                    class="user-table-avatar"
                  >
                    ${escapeHtml(
                      getInitials(
                        name
                      )
                    )}
                  </div>


                  <div>

                    <strong>
                      ${escapeHtml(
                        name
                      )}
                    </strong>

                  </div>

                </div>

              </td>


              <td>
                ${escapeHtml(
                  email
                )}
              </td>


              <td>

                <span
                  class="user-role"
                >
                  ${escapeHtml(
                    role
                  )}
                </span>

              </td>


              <td>

                <span
                  class="${statusClass}"
                >
                  ${escapeHtml(
                    capitalizeFirstLetter(
                      status
                    )
                  )}
                </span>

              </td>


              <td>

                ${actionHtml}

              </td>

            </tr>

          `;

        }
      )
      .join("");

}


// =========================================================
// UPDATE USER STATUS
// =========================================================

async function updateUserStatus(
  userId,
  status
) {

  if (
    !userId ||
    !status
  ) {

    return;

  }


  if (
    status !== "approved" &&
    status !== "rejected"
  ) {

    return;

  }


  const action =
    status === "approved"
      ? "approve"
      : "reject";


  const confirmed =
    confirm(
      `Are you sure you want to ${action} this user?`
    );


  if (!confirmed) {
    return;
  }


  try {

    // =====================================================
    // CORRECT AUTH TOKEN
    // =====================================================

    const token =
      localStorage.getItem(
        "stocklyAuthToken"
      );


    if (!token) {

      alert(
        "You are not logged in."
      );

      return;

    }


    const response =
      await fetchWithTimeout(
        `${API}/api/admin/users/${encodeURIComponent(userId)}/status`,
        {
          method: "PATCH",

          headers: {
            "Content-Type":
              "application/json",

            Authorization:
              `Bearer ${token}`
          },

          body:
            JSON.stringify({
              status
            })
        },
        30000
      );


    const data =
      await response.json();


    if (
      !response.ok ||
      !data.success
    ) {

      throw new Error(
        data.message ||
        "Unable to update user status."
      );

    }


    alert(
      status === "approved"
        ? "User approved successfully."
        : "User rejected successfully."
    );


    await loadUsers();


  } catch (error) {

    console.error(
      "Update user status error:",
      error
    );


    alert(
      error.message ||
      "Unable to update user status."
    );

  }

}

// =========================================================
// USER HELPER
// =========================================================

function capitalizeFirstLetter(
  value
) {

  if (!value) {
    return "";
  }


  return (
    value.charAt(0).toUpperCase() +
    value.slice(1)
  );

}


// =========================================================
// LOAD SETTINGS
// =========================================================

function loadSettings() {

  const savedName =
    localStorage.getItem(
      "stocklyProfileName"
    ) ||
    "User";


  const savedRole =
    localStorage.getItem(
      "stocklyProfileRole"
    ) ||
    "Inventory Manager";


  const savedCurrency =
    localStorage.getItem(
      "stocklyCurrency"
    ) ||
    "PHP";


  const savedLowStock =
    localStorage.getItem(
      "stocklyLowStockAlerts"
    );


  const savedDeleteConfirmation =
    localStorage.getItem(
      "stocklyDeleteConfirmation"
    );


  const nameInput =
    document.getElementById(
      "settingsFullName"
    );


  const roleInput =
    document.getElementById(
      "settingsRole"
    );


  if (nameInput) {

    nameInput.value =
      savedName;

  }


  if (roleInput) {

    roleInput.value =
      savedRole;

  }


  setText(
    "settingsProfileName",
    savedName
  );


  setText(
    "settingsProfileRole",
    savedRole
  );


  setText(
    "sidebarUserName",
    savedName
  );


  setText(
    "sidebarUserRole",
    savedRole === "Administrator"
      ? "Admin"
      : savedRole
  );


  const initials =
    getInitials(
      savedName
    );


  setText(
    "settingsAvatar",
    initials
  );


  setText(
    "sidebarAvatar",
    initials
  );


  setText(
    "topbarAvatar",
    initials
  );


  updateDashboardGreeting();


  const currency =
    document.getElementById(
      "currencySetting"
    );


  if (currency) {

    currency.value =
      savedCurrency;

  }


  const lowStock =
    document.getElementById(
      "lowStockAlertSetting"
    );


  if (lowStock) {

    lowStock.checked =
      savedLowStock !== "false";

  }


  const deleteConfirmation =
    document.getElementById(
      "deleteConfirmationSetting"
    );


  if (deleteConfirmation) {

    deleteConfirmation.checked =
      savedDeleteConfirmation !== "false";

  }


  updateDashboard();


  if (
    document
      .getElementById(
        "page-products"
      )
      ?.classList
      .contains("active-page")
  ) {

    filterProducts();

  }


  renderCategories();

}


// =========================================================
// SAVE PROFILE
// =========================================================

function saveProfile() {

  const nameInput =
    document.getElementById(
      "settingsFullName"
    );


  const roleInput =
    document.getElementById(
      "settingsRole"
    );


  if (!nameInput || !roleInput) {
    return;
  }


  const name =
    nameInput.value.trim();


  const role =
    roleInput.value.trim();


  if (!name) {

    alert(
      "Please enter your full name."
    );

    nameInput.focus();

    return;

  }


  if (!role) {

    alert(
      "Please enter your role."
    );

    roleInput.focus();

    return;

  }


  localStorage.setItem(
    "stocklyProfileName",
    name
  );


  localStorage.setItem(
    "stocklyProfileRole",
    role
  );


  const savedUser =
    localStorage.getItem(
      "stocklyUser"
    );


  if (savedUser) {

    try {

      const user =
        JSON.parse(savedUser);


      user.name =
        name;


      user.role =
        role;


      localStorage.setItem(
        "stocklyUser",
        JSON.stringify(user)
      );


    } catch {}

  }


  loadSettings();


  alert(
    "Profile updated successfully."
  );

}


// =========================================================
// SYSTEM SETTINGS
// =========================================================

function saveSystemSettings() {

  const currency =
    document.getElementById(
      "currencySetting"
    );


  const lowStock =
    document.getElementById(
      "lowStockAlertSetting"
    );


  const deleteConfirmation =
    document.getElementById(
      "deleteConfirmationSetting"
    );


  if (currency) {

    localStorage.setItem(
      "stocklyCurrency",
      currency.value
    );

  }


  if (lowStock) {

    localStorage.setItem(
      "stocklyLowStockAlerts",
      String(
        lowStock.checked
      )
    );

  }


  if (deleteConfirmation) {

    localStorage.setItem(
      "stocklyDeleteConfirmation",
      String(
        deleteConfirmation.checked
      )
    );

  }


  updateDashboard();

  filterProducts();

  renderCategories();


  alert(
    "System settings saved successfully."
  );

}


// =========================================================
// BACKUP DATA
// =========================================================

async function backupData() {

  try {

    await loadProducts();


    try {

      const token =
        localStorage.getItem(
          "stocklyAuthToken"
        );


      const res =
        await fetch(
          `${API}/api/transactions`,
          {
            headers: {
              Authorization:
                `Bearer ${token}`
            }
          }
        );


      if (res.ok) {

        const data =
          await res.json();


        if (data.success) {

          allTransactions =
            Array.isArray(
              data.transactions
            )
              ? data.transactions
              : [];

        }

      }

    } catch (transactionError) {

      console.warn(
        "Could not refresh transactions before backup:",
        transactionError
      );

    }


    const backup = {

      application:
        "Stockly | MiniInventory",

      version:
        "1.0",

      generatedAt:
        new Date().toISOString(),

      products:
        products,

      transactions:
        allTransactions,

      settings: {

        profileName:
          localStorage.getItem(
            "stocklyProfileName"
          ) ||
          "User",

        profileRole:
          localStorage.getItem(
            "stocklyProfileRole"
          ) ||
          "Inventory Manager",

        currency:
          localStorage.getItem(
            "stocklyCurrency"
          ) ||
          "PHP",

        lowStockAlerts:
          localStorage.getItem(
            "stocklyLowStockAlerts"
          ) !== "false",

        deleteConfirmation:
          localStorage.getItem(
            "stocklyDeleteConfirmation"
          ) !== "false"

      }

    };


    const blob =
      new Blob(
        [
          JSON.stringify(
            backup,
            null,
            2
          )
        ],
        {
          type:
            "application/json"
        }
      );


    const url =
      URL.createObjectURL(
        blob
      );


    const link =
      document.createElement(
        "a"
      );


    const date =
      new Date()
        .toISOString()
        .slice(
          0,
          10
        );


    link.href =
      url;


    link.download =
      `stockly-backup-${date}.json`;


    document.body.appendChild(
      link
    );


    link.click();


    document.body.removeChild(
      link
    );


    setTimeout(
      () => {

        URL.revokeObjectURL(
          url
        );

      },
      1000
    );


    alert(
      "Backup created successfully."
    );


  } catch (err) {

    console.error(
      "Backup error:",
      err
    );


    alert(
      "Unable to create backup."
    );

  }

}


// =========================================================
// DARK MODE
// =========================================================

function setupTheme() {

  const themeToggle =
    document.getElementById(
      "themeToggle"
    );


  if (!themeToggle) {
    return;
  }


  const savedTheme =
    localStorage.getItem(
      "stocklyTheme"
    ) ||
    "light";


  // APPLY SAVED THEME

  if (savedTheme === "dark") {

    document.body.classList.add(
      "dark-mode"
    );

  } else {

    document.body.classList.remove(
      "dark-mode"
    );

  }


  updateThemeButton(
    savedTheme
  );


  // TOGGLE THEME

  themeToggle.addEventListener(
    "click",
    () => {

      const isDark =
        document.body.classList.toggle(
          "dark-mode"
        );


      const newTheme =
        isDark
          ? "dark"
          : "light";


      localStorage.setItem(
        "stocklyTheme",
        newTheme
      );


      updateThemeButton(
        newTheme
      );

    }
  );

}


function updateThemeButton(
  theme
) {

  const button =
    document.getElementById(
      "themeToggle"
    );


  if (!button) {
    return;
  }


  button.textContent =
    theme === "dark"
      ? "☀"
      : "☼";


  button.setAttribute(
    "aria-label",
    theme === "dark"
      ? "Switch to light mode"
      : "Switch to dark mode"
  );

}


// =========================================================
// GET INITIALS
// =========================================================

function getInitials(name) {

  const parts =
    String(name)
      .trim()
      .split(/\s+/)
      .filter(Boolean);


  if (!parts.length) {

    return "US";

  }


  if (parts.length === 1) {

    return parts[0]
      .substring(
        0,
        2
      )
      .toUpperCase();

  }


  return (
    parts[0][0] +
    parts[parts.length - 1][0]
  ).toUpperCase();

}


// =========================================================
// TRANSACTION DATE
// =========================================================

function formatTransactionDate(value) {

  const date =
    getTransactionDate(
      value
    );


  if (!date) {

    return "Recently";

  }


  return date.toLocaleString(
    "en-US",
    {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit"
    }
  );

}


// =========================================================
// CURRENCY
// =========================================================

function getCurrency() {

  return (
    localStorage.getItem(
      "stocklyCurrency"
    ) ||
    "PHP"
  );

}


function formatCurrency(value) {

  const amount =
    Number(
      value || 0
    );


  const currency =
    getCurrency();


  if (currency === "USD") {

    return (
      "$" +
      amount.toLocaleString(
        "en-US",
        {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2
        }
      )
    );

  }


  return (
    "₱" +
    amount.toLocaleString(
      "en-PH",
      {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }
    )
  );

}


// =========================================================
// AI ASSISTANT
// =========================================================

function setupAI() {

  const launcher =
    document.getElementById(
      "aiLauncher"
    );


  const panel =
    document.getElementById(
      "aiPanel"
    );


  const close =
    document.getElementById(
      "aiClose"
    );


  const form =
    document.getElementById(
      "aiForm"
    );


  const input =
    document.getElementById(
      "aiInput"
    );


  const messages =
    document.getElementById(
      "aiMessages"
    );


  if (
    !launcher ||
    !panel ||
    !close ||
    !form ||
    !input ||
    !messages
  ) {

    return;

  }


  // =======================================================
  // OPEN AI
  // =======================================================

  launcher.addEventListener(
    "click",
    () => {

      panel.classList.add(
        "open"
      );

      input.focus();

    }
  );


  // =======================================================
  // CLOSE AI
  // =======================================================

  close.addEventListener(
    "click",
    () => {

      panel.classList.remove(
        "open"
      );

    }
  );


  // =======================================================
  // ADD CHAT BUBBLE
  // =======================================================

  function addBubble(
    text,
    type
  ) {

    const div =
      document.createElement(
        "div"
      );


    div.className =
      `bubble ${type}`;


    let cleanText =
      String(text || "");


    // Remove bold markdown
    cleanText =
      cleanText.replace(
        /\*\*(.*?)\*\*/g,
        "$1"
      );


    // Remove italic markdown
    cleanText =
      cleanText.replace(
        /(?<!\*)\*([^*\n]+)\*(?!\*)/g,
        "$1"
      );


    // Convert bullet asterisks to bullet points
    cleanText =
      cleanText.replace(
        /^\s*\*\s+/gm,
        "• "
      );


    // Remove markdown headings
    cleanText =
      cleanText.replace(
        /^\s*#{1,6}\s*/gm,
        ""
      );


    div.textContent =
      cleanText;


    messages.appendChild(
      div
    );


    messages.scrollTop =
      messages.scrollHeight;


    return div;

  }


  // =======================================================
  // SEND MESSAGE
  // =======================================================

  form.addEventListener(
    "submit",
    async e => {

      e.preventDefault();


      const message =
        input.value.trim();


      if (!message) {

        return;

      }


      // =====================================================
      // SHOW USER MESSAGE
      // =====================================================

      addBubble(
        message,
        "user"
      );


      // Clear input after displaying user message
      input.value = "";


      // =====================================================
      // SHOW THINKING
      // =====================================================

      const loading =
        addBubble(
          "Thinking...",
          "assistant"
        );


      try {

        const token =
          localStorage.getItem(
            "stocklyAuthToken"
          );


        const res =
          await fetch(
            `${API}/api/ai/chat`,
            {

              method: "POST",

              headers: {
                "Content-Type":
                  "application/json",

                Authorization:
                  `Bearer ${token}`
              },

              body:
                JSON.stringify({
                  message
                })

            }
          );


        const data =
          await res.json();


        loading.remove();


        if (
          !res.ok ||
          !data.success
        ) {

          throw new Error(
            data.message ||
            "AI is unavailable."
          );

        }


        // ===================================================
        // SHOW AI RESPONSE
        // ===================================================

        addBubble(
          data.reply,
          "assistant"
        );


      } catch (err) {

        loading.remove();


        addBubble(
          "The AI Assistant is temporarily unavailable. Please try again later.",
          "assistant"
        );


        console.error(
          "AI error:",
          err
        );

      }

    }
  );

}

// =========================================================
// HELPERS
// =========================================================

function setText(
  id,
  value
) {

  const el =
    document.getElementById(
      id
    );


  if (el) {

    el.textContent =
      value;

  }

}


// =========================================================
// PRODUCT ERROR
// =========================================================

function showProductLoadingError() {

  const body =
    document.getElementById(
      "productsBody"
    );


  if (!body) {
    return;
  }


  body.innerHTML = `

    <tr>

      <td
        colspan="6"
        class="empty-table"
      >
        Unable to connect to the Stockly server.
        Please make sure the backend is running.
      </td>

    </tr>

  `;

}


// =========================================================
// ESCAPE HTML
// =========================================================

function escapeHtml(value) {

  return String(
    value ?? ""
  ).replace(
    /[&<>"']/g,
    c => ({

      "&": "&amp;",

      "<": "&lt;",

      ">": "&gt;",

      '"': "&quot;",

      "'": "&#039;"

    }[c])
  );

}// =========================================================
// MOBILE SIDEBAR
// =========================================================

function setupSidebar() {

  const sidebar =
    document.getElementById("sidebar");

  const menuButton =
    document.getElementById("mobileMenuButton");

  const closeButton =
    document.getElementById("sidebarClose");

  const overlay =
    document.getElementById("sidebarOverlay");

  if (
    !sidebar ||
    !menuButton ||
    !closeButton ||
    !overlay
  ) {
    return;
  }


  // OPEN SIDEBAR
  menuButton.addEventListener("click", () => {

    sidebar.classList.add("open");

    overlay.classList.add("open");

    document.body.classList.add("sidebar-open");

  });


  // CLOSE SIDEBAR
  closeButton.addEventListener("click", () => {

    sidebar.classList.remove("open");

    overlay.classList.remove("open");

    document.body.classList.remove("sidebar-open");

  });


  // CLOSE WHEN OVERLAY IS CLICKED
  overlay.addEventListener("click", () => {

    sidebar.classList.remove("open");

    overlay.classList.remove("open");

    document.body.classList.remove("sidebar-open");

  });


  // CLOSE AFTER CLICKING A NAVIGATION ITEM
  document.querySelectorAll(".nav-item").forEach(item => {

    item.addEventListener("click", () => {

      sidebar.classList.remove("open");

      overlay.classList.remove("open");

      document.body.classList.remove("sidebar-open");

    });

  });

}
// =========================================================
// NOTIFICATIONS
// =========================================================

function setupNotifications() {

  const button =
    document.getElementById("notificationButton");

  const panel =
    document.getElementById("notificationPanel");

  const badge =
    document.getElementById("notificationBadge");

  const list =
    document.getElementById("notificationList");

  const countText =
    document.getElementById("notificationCount");


  if (
    !button ||
    !panel ||
    !badge ||
    !list ||
    !countText
  ) {
    return;
  }


  // OPEN / CLOSE NOTIFICATIONS

  button.addEventListener("click", (event) => {

    event.stopPropagation();

    panel.classList.toggle("open");

  });


  // CLOSE WHEN CLICKING OUTSIDE

  document.addEventListener("click", (event) => {

    if (
      !panel.contains(event.target) &&
      !button.contains(event.target)
    ) {

      panel.classList.remove("open");

    }

  });


  // INITIAL LOAD

  updateNotifications();

}

// =========================================================
// UPDATE NOTIFICATIONS
// =========================================================

function updateNotifications() {

  const badge =
    document.getElementById("notificationBadge");

  const list =
    document.getElementById("notificationList");

  const countText =
    document.getElementById("notificationCount");

  const clearButton =
    document.getElementById("clearNotifications");


  if (
    !badge ||
    !list ||
    !countText
  ) {
    return;
  }


  const notifications = [];


  // =========================================
  // CHECK IF NOTIFICATIONS WERE CLEARED
  // =========================================

  const notificationsCleared =
    localStorage.getItem("stocklyNotificationsCleared") === "true";


  // =========================================
  // LOW / OUT OF STOCK
  // =========================================

  if (!notificationsCleared) {

    products.forEach(product => {

      const quantity =
        Number(product.quantity) || 0;

      const minimum =
        Number(product.minimum) || 0;


      if (quantity === 0) {

        notifications.push({

          type: "out",

          icon: "🔴",

          title: "Out of Stock",

          message:
            `${product.name} is currently out of stock.`

        });

      }


      else if (quantity <= minimum) {

        notifications.push({

          type: "low",

          icon: "🟡",

          title: "Low Stock",

          message:
            `${product.name} has only ${quantity} unit${quantity === 1 ? "" : "s"} remaining.`

        });

      }

    });

  }


  // =========================================
  // NOTIFICATION COUNT
  // =========================================

  const total =
    notifications.length;


  if (total > 0) {

    badge.textContent =
      total > 99 ? "99+" : total;

    countText.textContent =
      `${total} notification${total === 1 ? "" : "s"}`;

  }

  else {

    badge.textContent = "";

    countText.textContent =
      "No new notifications";

  }


  // =========================================
  // CLEAR BUTTON
  // =========================================

  if (clearButton) {

    clearButton.style.display =
      total > 0 ? "block" : "none";


    clearButton.onclick = () => {

      localStorage.setItem(
        "stocklyNotificationsCleared",
        "true"
      );

      updateNotifications();

    };

  }


  // =========================================
  // EMPTY STATE
  // =========================================

  if (total === 0) {

    list.innerHTML = `
      <div class="notification-empty">
        ✓ No new notifications.
      </div>
    `;

    return;
  }


  // =========================================
  // RENDER NOTIFICATIONS
  // =========================================

  list.innerHTML =
    notifications
      .map(notification => {

        return `
          <div class="notification-item">

            <div class="notification-icon">
              ${notification.icon}
            </div>

            <div class="notification-content">

              <b>
                ${escapeHtml(notification.title)}
              </b>

              <p>
                ${escapeHtml(notification.message)}
              </p>

            </div>

          </div>
        `;

      })
      .join("");

}


// =========================================================
// CLEAR NOTIFICATIONS WHEN NEW DATA IS AVAILABLE
// =========================================================

function resetNotifications() {

  localStorage.removeItem(
    "stocklyNotificationsCleared"
  );

  updateNotifications();

}
// =========================================================
// CHANGE PASSWORD
// =========================================================

async function changePassword() {

  const currentPassword =
    prompt("Enter your current password:");

  if (currentPassword === null) {
    return;
  }


  const newPassword =
    prompt("Enter your new password:");

  if (newPassword === null) {
    return;
  }


  const confirmPassword =
    prompt("Confirm your new password:");

  if (confirmPassword === null) {
    return;
  }


  // -----------------------------------------
  // VALIDATION
  // -----------------------------------------

  if (!currentPassword.trim()) {

    alert(
      "Please enter your current password."
    );

    return;
  }


  if (newPassword.length < 6) {

    alert(
      "New password must be at least 6 characters."
    );

    return;
  }


  if (newPassword !== confirmPassword) {

    alert(
      "New passwords do not match."
    );

    return;
  }


  if (currentPassword === newPassword) {

    alert(
      "Your new password must be different from your current password."
    );

    return;
  }


  const token =
    localStorage.getItem(
      "stocklyAuthToken"
    );


  if (!token) {

    alert(
      "Your session has expired. Please log in again."
    );

    return;
  }


  try {

    const res =
      await fetch(
        `${API}/api/auth/change-password`,
        {

          method: "POST",

          headers: {
            "Content-Type":
              "application/json",

            Authorization:
              `Bearer ${token}`
          },

          body:
            JSON.stringify({
              currentPassword,
              newPassword
            })

        }
      );


    const data =
      await res.json();


    if (!res.ok || !data.success) {

      throw new Error(
        data.message ||
        "Unable to change password."
      );

    }


    alert(
      "Password changed successfully!"
    );


  } catch (error) {

    console.error(
      "Change password error:",
      error
    );


    alert(
      error.message ||
      "Unable to change password."
    );

  }

}



// =========================================================
// LOGOUT
// =========================================================

async function logout() {

  const token =
    localStorage.getItem(
      "stocklyAuthToken"
    );


  try {

    if (token) {

      await fetch(
        `${API}/api/auth/logout`,
        {

          method: "POST",

          headers: {
            Authorization:
              `Bearer ${token}`
          }

        }
      );

    }

  } catch (error) {

    console.error(
      "Logout error:",
      error
    );

  }


  // -----------------------------------------
  // CLEAR LOGIN DATA
  // -----------------------------------------

  localStorage.removeItem(
    "stocklyAuthToken"
  );

  localStorage.removeItem(
    "stocklyUser"
  );

  localStorage.removeItem(
    "stocklyProfileName"
  );


  // -----------------------------------------
  // HIDE APP
  // -----------------------------------------

  const appShell =
    document.getElementById(
      "appShell"
    );


  if (appShell) {

    appShell.style.display =
      "none";

  }


  // -----------------------------------------
  // SHOW LOGIN
  // -----------------------------------------

  const authScreen =
    document.getElementById(
      "authScreen"
    );


  if (authScreen) {

    authScreen.style.display =
      "flex";

  }


  // -----------------------------------------
  // SHOW LOGIN FORM
  // -----------------------------------------

  const loginContainer =
    document.getElementById(
      "loginContainer"
    );


  const registerContainer =
    document.getElementById(
      "registerContainer"
    );


  if (loginContainer) {

    loginContainer.classList.add(
      "active"
    );

  }


  if (registerContainer) {

    registerContainer.classList.remove(
      "active"
    );

  }


  // -----------------------------------------
  // RESET LOGIN FORM
  // -----------------------------------------

  const loginForm =
    document.getElementById(
      "loginForm"
    );


  if (loginForm) {

    loginForm.reset();

  }


  // -----------------------------------------
  // RESET REGISTER FORM
  // -----------------------------------------

  const registerForm =
    document.getElementById(
      "registerForm"
    );


  if (registerForm) {

    registerForm.reset();

  }


  // -----------------------------------------
  // CLEAR MESSAGES
  // -----------------------------------------

  const loginMessage =
    document.getElementById(
      "loginMessage"
    );


  const registerMessage =
    document.getElementById(
      "registerMessage"
    );


  if (loginMessage) {

    loginMessage.textContent =
      "";

  }


  if (registerMessage) {

    registerMessage.textContent =
      "";

  }

}
// =========================================================
// RENDER PRODUCTS
// =========================================================

function renderProducts(list) {

  const body =
    document.getElementById(
      "productsBody"
    );


  if (!body) {
    return;
  }


  if (
    !Array.isArray(list) ||
    list.length === 0
  ) {

    body.innerHTML = `

      <tr>

        <td
          colspan="6"
          class="empty-table"
        >
          No products found.
        </td>

      </tr>

    `;

    return;
  }


  body.innerHTML =
    list
      .map(product => {

        const quantity =
          Number(
            product.quantity || 0
          );


        const minimum =
          Number(
            product.minimum || 0
          );


        let status =
          "In Stock";


        let statusClass =
          "status-in";


        if (quantity === 0) {

          status =
            "Out of Stock";

          statusClass =
            "status-out";

        } else if (
          quantity <= minimum
        ) {

          status =
            "Low Stock";

          statusClass =
            "status-low";

        }


        return `

          <tr>

            <td>
              ${escapeHtml(
                product.name || ""
              )}
            </td>


            <td>
              ${escapeHtml(
                product.category || ""
              )}
            </td>


            <td>
              ₱${Number(
                product.price || 0
              ).toLocaleString(
                "en-PH",
                {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2
                }
              )}
            </td>


            <td>
              ${quantity}
            </td>


            <td>

              <span
                class="status-badge ${statusClass}"
              >
                ${status}
              </span>

            </td>


            <td>
<button
  type="button"
  class="action-btn edit-btn"
  onclick="openEditProduct('${product.id}')"
  title="Edit Product"
>
  <i class="fa-solid fa-pen"></i>
  <span>Edit</span>
</button>


<button
  type="button"
  class="action-btn delete-btn"
  onclick="deleteProduct('${product.id}')"
  title="Delete Product"
>
  <i class="fa-solid fa-trash"></i>
  <span>Delete</span>
</button>

            </td>

          </tr>

        `;

      })
      .join("");

}

# React Architecture & Technical Implementation Document

This document details the React 19 concepts, state management patterns, routing architectures, and operational logics implemented in the **TrendHive** storefront and admin portal. It is designed to serve as a comprehensive technical guide for internship presentations and code reviews.

---

## 🏗️ 1. Global State Management (React Context API)

Instead of using heavy external libraries (like Redux), TrendHive leverages the **React Context API** (`createContext` + `useContext`) to achieve clean, reactive global state propagation. The application is divided into three major context boundaries:

### 🛒 A. `ShopContext`
* **File Reference**: [ShopContext.jsx](file:///c:/Users/yashg/Documents/e-commerce/E-commerce/src/context/ShopContext.jsx)
* **Purpose**: Manages the storefront catalog, customer session, cart, wishlist, and notification systems.
* **Core Logics**:
  * **Cart Management**: Uses stateful arrays to maintain checkout items. If an item already exists, it increments the quantity; otherwise, it appends a new item structure.
  * **Persistent Sessions**: Syncs customer profiles and cart states using `localStorage` so items survive page refreshes.
  * **Transactional Calculations**: Dynamically computes cart subtotals, active coupon discounts (percentage-based deductions), shipping fees, and loyalty points rewards (₹100 spent = 10 points).
  * **Catalog Synchronization**: Connects to backend endpoints (`/api/products`, `/api/orders`) and loads metrics on request.

### 🛡️ B. `AdminAuthContext`
* **File Reference**: [AdminAuthContext.jsx](file:///c:/Users/yashg/Documents/e-commerce/E-commerce/src/context/AdminAuthContext.jsx)
* **Purpose**: Coordinates administrator privileges, sessions, and styles.
* **Core Logics**:
  * **Session Persistence**: Maintains the active admin user inside `localStorage` for tab-persistent administrative control.
  * **Theme Tokens Mapping**: Implements the `getTokens(theme)` helper which maps strict design variables (`bgBase`, `bgSurface`, `accent`, `border`, etc.) according to the active theme ('light' vs 'dark').

### 🌓 C. `ThemeContext`
* **File Reference**: [ThemeContext.jsx](file:///c:/Users/yashg/Documents/e-commerce/E-commerce/src/context/ThemeContext.jsx)
* **Purpose**: Manages storefront theme settings (adds/removes `dark` class list on `document.documentElement`).

---

## ⚡ 2. Custom Hooks & React Core Hooks Usage

### 🔄 A. `useEffect` (Side Effects & Lifecycle Management)
* **Data Fetching on Mount**: Used in [AdminDashboard.jsx](file:///c:/Users/yashg/Documents/e-commerce/E-commerce/src/pages/admin/AdminDashboard.jsx) and product/order panels to pull the latest stats from the REST API as soon as the component enters the DOM.
* **Cleanups and Window Observers**: Used in [AdminLayout.jsx](file:///c:/Users/yashg/Documents/e-commerce/E-commerce/src/components/admin/AdminLayout.jsx) to register dynamic viewport resize checks (automatic sidebar collapse on tablets/phones) and clean them up when the component unmounts to prevent memory leaks.
* **Security Interceptors**: Placed on the storefront mount wrapper to wipe active session details if the same browser tab navigates back from `/admin` to `/`.

### 📌 B. `useState` (Local Component States)
* **Step-Based Progressions**: Controls forgot password forms (Step 1: Email ➜ Step 2: OTP Entry ➜ Step 3: New Password/Skip ➜ Step 4: Success).
* **UI Controls**: Handles toggle inputs (show/hide password characters via Lucide icon triggers), loading animations, search inputs, modal visibility, and error banners.

---

## 🗺️ 3. Single-Page Application (SPA) Routing & Security Guards

The application uses **React Router DOM v7** to implement smooth client-side routing without browser page-reloads.

### 🔐 A. Navigation Security Guard (`RequireAdmin`)
* **File Reference**: [RequireAdmin.jsx](file:///c:/Users/yashg/Documents/e-commerce/E-commerce/src/components/admin/RequireAdmin.jsx)
* **Logic**: Wraps all private dashboard routes. If `adminUser` state is empty, it halts rendering and uses React Router's `<Navigate to="/admin/login" replace />` to redirect the user, passing the original route in the transition history state so they can return there upon successful log in.

### 🔄 B. The Tab-Aware Logout Guard (App-level Logic)
* **Problem**: If the admin navigates back to storefront pages, they should be logged out. However, if they just click the "Store" link (which opens storefront in a new tab), they should remain logged in.
* **Logic**:
  1. Whenever the admin panel is successfully loaded, `RequireAdmin` triggers a lifecycle effect writing a flag `trendhive_admin_active_tab: true` to `sessionStorage`.
  2. If the user navigates back to storefront routes in the **same tab**, the `Storefront` component mounts, finds `trendhive_admin_active_tab` in its `sessionStorage`, deletes it, and calls `adminLogout()` to clear the session.
  3. If they open the storefront in a **new tab**, `sessionStorage` starts empty, meaning the storefront mounts safely without wiping the admin session stored in the shared `localStorage`.

---

## 🎨 4. CSS Design Tokens & Theme Switching

Instead of relying solely on utility classes, the project employs **CSS Custom Properties (CSS variables)** scoped inside light and dark themes.

### 🎨 A. CSS Variables Mapping
Defined in [index.css](file:///c:/Users/yashg/Documents/e-commerce/E-commerce/src/index.css) and [admin.css](file:///c:/Users/yashg/Documents/e-commerce/E-commerce/src/components/admin/admin.css):
* `--admin-bg-base`: Core background color of the screen.
* `--admin-bg-surface`: Background color of dashboards cards and navigation sidebars.
* `--admin-accent`: Color for focused borders, selection points, and priority buttons.
* **Logic**: Changing the state of `theme` in `AdminAuthContext` updates the top-level container className (`admin-theme-light` or `admin-theme-dark`), automatically shifting all nested child styles matching those CSS variables.

---

## 🛠️ 5. React 19 Compiler Support

TrendHive's frontend integrates the **React 19 Compiler** (`babel-plugin-react-compiler`) in its bundler context ([package.json](file:///c:/Users/yashg/Documents/e-commerce/E-commerce/package.json)):
* **Automatic Memoization**: The compiler automatically parses component trees and applies optimized caching mechanisms for functions and elements (avoiding manual `useMemo` and `useCallback` boilerplate).
* **Performance Enhancements**: Prevents unnecessary renders in product catalog grids and statistics counters.

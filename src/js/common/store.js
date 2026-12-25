// store.js: the ONLY data layer of the app (phase 1: no backend).
// Default data comes from src/data/*.json (built into the site).
// Visitor changes (cart, new orders, admin edits) are kept in this
// browser's localStorage under keys starting with "avia.".
// Phase 2 (backend) replaces this file; shop and admin code stay the same.

import defaultProducts from "../../data/products.json";
import defaultUser from "../../data/user.json";
import defaultCustomer from "../../data/customer.json";
import defaultOrders from "../../data/orders.json";
import defaultOrderItems from "../../data/order-items.json";

const KEYS = {
    products: "avia.products", // products edited in the admin panel
    cart: "avia.cart",
    orders: "avia.orders",
    orderItems: "avia.orderItems",
};

// --- localStorage helpers (never throw: storage can be full or blocked) ---

const readStored = (key) => {
    try {
        const text = localStorage.getItem(key);
        return text === null ? null : JSON.parse(text);
    } catch (error) {
        console.warn(`Could not read "${key}" from localStorage:`, error);
        return null;
    }
};

// Returns true when saved, false when not
const writeStored = (key, value) => {
    try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
    } catch (error) {
        console.warn(`Could not save "${key}" to localStorage:`, error);
        return false;
    }
};

const removeStored = (key) => {
    try {
        localStorage.removeItem(key);
    } catch (error) {
        console.warn(`Could not remove "${key}" from localStorage:`, error);
    }
};

// Copies, so callers can't change the defaults by accident
const copy = (value) => structuredClone(value);

// --- Products, user, customer ---

export const getProducts = () => {
    const stored = readStored(KEYS.products);
    const products = Array.isArray(stored) ? stored : copy(defaultProducts);
    return products.sort((a, b) => a.itemName.localeCompare(b.itemName));
};

// Used by the admin panel; returns true when saved
export const saveProducts = (products) => writeStored(KEYS.products, products);

// Back to products.json; cart and orders stay
export const resetProducts = () => removeStored(KEYS.products);

export const getUser = () => copy(defaultUser);

export const getCustomer = () => copy(defaultCustomer);

// --- Cart: array of { docId, itemId, qty, userId } ---

export const getCart = () => {
    const stored = readStored(KEYS.cart);
    return Array.isArray(stored) ? stored : [];
};

export const saveCart = (cartLines) => writeStored(KEYS.cart, cartLines);

// --- Orders: header records + order lines (linked by orderId) ---

export const getOrders = () => {
    const stored = readStored(KEYS.orders);
    return Array.isArray(stored) ? stored : copy(defaultOrders);
};

export const getOrderItems = () => {
    const stored = readStored(KEYS.orderItems);
    return Array.isArray(stored) ? stored : copy(defaultOrderItems);
};

export const addOrder = (order, orderLines) => {
    writeStored(KEYS.orders, [...getOrders(), order]);
    writeStored(KEYS.orderItems, [...getOrderItems(), ...orderLines]);
};

// --- IDs ---

// Unique id for records (built into modern browsers, replaces the uuid package)
export const createId = () => crypto.randomUUID();

// Short order number like "Q7K2M9XA"
export const createOrderNumber = (length = 8) => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let result = "";
    for (let i = 0; i < length; i++) {
        result += chars[Math.floor(Math.random() * chars.length)];
    }
    return result;
};

// --- Reset: forget everything this browser changed ---

export const resetDemoData = () => {
    Object.values(KEYS).forEach(removeStored);
};

// Admin controller: connects the product table (admin-view.js) with the data (store.js).
// Every action reads the current products, changes one of them and saves the list again.

import { AdminView } from "./admin-view.js";
import * as store from "../common/store.js";

const SAVE_FAILED_MESSAGE =
    "Not saved: this browser blocks local storage, or it is full.";

export class AdminController {
    constructor() {
        this.adminView = new AdminView();
    }

    initializeAppMain = () => {
        this.adminView.renderProductTable(store.getProducts());
        this.adminView.tableContainerNode.addEventListener(
            "click",
            this.handleTableClick
        );
        this.adminView.exportBtnNode.addEventListener(
            "click",
            this.exportProducts
        );
        this.adminView.resetProductsBtnNode.addEventListener(
            "click",
            this.resetProducts
        );
    };

    // Same format as src/data/products.json, so the file can replace it
    exportProducts = () => {
        const products = store.getProducts();
        const text = JSON.stringify(products, null, 4) + "\n";
        this.adminView.downloadFile("products.json", text);
        this.adminView.showStatus(
            `Exported ${products.length} products (saved rows only).`
        );
    };

    resetProducts = () => {
        const confirmed = window.confirm(
            "Reset all products to the default data? Your product edits in this browser will be removed. Cart and orders stay."
        );
        if (!confirmed) return;

        store.resetProducts();
        this.adminView.renderProductTable(store.getProducts());
        this.adminView.showStatus("Products are back to the default data.");
    };

    // One listener for all row buttons: the button says what to do,
    // its table row says with which product
    handleTableClick = (event) => {
        const button = event.target.closest("button[data-action]");
        if (!button) return;

        const row = button.closest("tr");
        const products = store.getProducts();
        const product = products.find((item) => item.docId === row.dataset.docId);

        if (!product) {
            this.adminView.showStatus(
                "This product no longer exists. Please reload the page.",
                true
            );
            return;
        }

        const actions = {
            clone: this.cloneProduct,
            save: this.saveProduct,
            delete: this.deleteProduct,
        };
        actions[button.dataset.action](products, product, row);
    };

    cloneProduct = (products, product, row) => {
        // Both ids must be new: the shop finds products by itemId
        const clone = {
            ...product,
            docId: store.createId(),
            itemId: store.createId(),
            itemName: `${product.itemName} (copy)`,
        };

        if (!this.saveProducts([...products, clone])) return;
        this.adminView.addRowAfter(row, clone);
        this.adminView.showStatus(`Added: ${clone.itemName}`);
    };

    saveProduct = (products, product, row) => {
        // Shows the browser's own message if a value is missing or not a number
        if (!this.adminView.isRowValid(row)) return;

        const updated = { ...product, ...this.adminView.readRow(row) };
        const newProducts = products.map((item) =>
            item.docId === product.docId ? updated : item
        );

        if (!this.saveProducts(newProducts)) return;
        this.adminView.updateRowLabels(row, updated);
        this.adminView.showStatus(`Saved: ${updated.itemName}`);
    };

    deleteProduct = (products, product, row) => {
        if (!window.confirm(`Delete "${product.itemName}"?`)) return;

        const newProducts = products.filter(
            (item) => item.docId !== product.docId
        );

        if (!this.saveProducts(newProducts)) return;
        this.adminView.removeRow(row);
        this.adminView.showStatus(`Deleted: ${product.itemName}`);
    };

    // Returns true when saved; otherwise tells the user and returns false
    saveProducts = (products) => {
        const isSaved = store.saveProducts(products);
        if (!isSaved) this.adminView.showStatus(SAVE_FAILED_MESSAGE, true);
        return isSaved;
    };
}

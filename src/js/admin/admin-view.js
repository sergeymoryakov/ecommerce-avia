// Admin view: builds the product table and reads values back from it.

// Table columns, in this order. "key" = field name in products.json.
const PRODUCT_FIELDS = [
    { key: "itemName", label: "Name", required: true },
    { key: "itemPN", label: "Part number" },
    { key: "itemCat", label: "Category" },
    { key: "itemPrice", label: "Price", type: "number", step: "any" },
    { key: "itemCurrency", label: "Currency" },
    { key: "itemQty", label: "Quantity", type: "number", step: "1" },
    { key: "itemCondition", label: "Condition" },
    { key: "itemLeadTime", label: "Lead time" },
    { key: "itemCertification", label: "Certification" },
    { key: "itemSN", label: "Serial number" },
    { key: "itemImg", label: "Photo file" },
    { key: "itemDescription", label: "Description" },
    { key: "transDate", label: "Transaction date" },
    { key: "transId", label: "Transaction ID" },
    // Ids link products to carts and orders, so they can't be edited
    { key: "itemId", label: "Item ID", readOnly: true },
    { key: "docId", label: "Document ID", readOnly: true },
];

const ROW_ACTIONS = [
    { action: "save", label: "Save" },
    { action: "clone", label: "Clone" },
    { action: "delete", label: "Delete" },
];

export class AdminView {
    constructor() {
        this.tableContainerNode = document.getElementById("productTable");
        this.statusNode = document.getElementById("adminStatus");
        this.exportBtnNode = document.getElementById("exportBtn");
        this.resetProductsBtnNode = document.getElementById("resetProductsBtn");
    }

    // --- Table ---

    renderProductTable = (products) => {
        const table = document.createElement("table");
        table.className = "db-section__table";

        const head = document.createElement("thead");
        head.appendChild(this.createHeaderRow());

        const body = document.createElement("tbody");
        for (const product of products) {
            body.appendChild(this.createProductRow(product));
        }

        table.append(head, body);
        this.tableContainerNode.replaceChildren(table);
    };

    createHeaderRow = () => {
        const row = document.createElement("tr");
        for (const label of [
            "Actions",
            ...PRODUCT_FIELDS.map((field) => field.label),
        ]) {
            const cell = document.createElement("th");
            cell.className = "db-section__table_cell";
            cell.scope = "col";
            cell.textContent = label;
            row.appendChild(cell);
        }
        return row;
    };

    createProductRow = (product) => {
        const row = document.createElement("tr");
        row.dataset.docId = product.docId;

        const actionsCell = document.createElement("td");
        actionsCell.className = "db-section__table_cell admin-actions";
        for (const { action, label } of ROW_ACTIONS) {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "db-section__table_btn";
            button.dataset.action = action;
            button.textContent = label;
            actionsCell.appendChild(button);
        }
        row.appendChild(actionsCell);

        for (const field of PRODUCT_FIELDS) {
            const cell = document.createElement("td");
            cell.className = "db-section__table_cell";
            cell.appendChild(this.createInput(field, product[field.key]));
            row.appendChild(cell);
        }

        this.updateRowLabels(row, product);
        return row;
    };

    createInput = (field, value) => {
        const input = document.createElement("input");
        input.name = field.key;
        input.type = field.type ?? "text";
        input.readOnly = field.readOnly ?? false;
        input.required = field.required ?? false;
        if (field.type === "number") {
            input.min = "0";
            input.step = field.step;
            input.required = true;
        }
        input.value = value ?? "";
        return input;
    };

    // Names for screen readers, e.g. "Price, Oil Filter" and "Delete Oil Filter"
    updateRowLabels = (row, product) => {
        for (const { key, label } of PRODUCT_FIELDS) {
            this.getInput(row, key).ariaLabel = `${label}, ${product.itemName}`;
        }
        for (const { action, label } of ROW_ACTIONS) {
            row.querySelector(`[data-action="${action}"]`).ariaLabel =
                `${label} ${product.itemName}`;
        }
    };

    addRowAfter = (row, product) => {
        const newRow = this.createProductRow(product);
        row.after(newRow);
        this.getInput(newRow, "itemName").focus();
    };

    removeRow = (row) => row.remove();

    // --- Reading values ---

    getInput = (row, key) => row.querySelector(`input[name="${key}"]`);

    isRowValid = (row) => {
        // A name of only spaces counts as empty
        const nameInput = this.getInput(row, "itemName");
        nameInput.value = nameInput.value.trim();

        return [...row.querySelectorAll("input")].every((input) =>
            input.reportValidity()
        );
    };

    // Editable values of one row; number fields come back as real numbers
    readRow = (row) => {
        const values = {};
        for (const { key, type, readOnly } of PRODUCT_FIELDS) {
            if (readOnly) continue;
            const input = this.getInput(row, key);
            values[key] =
                type === "number" ? input.valueAsNumber : input.value.trim();
        }
        return values;
    };

    // --- Export ---

    // Downloads text as a file: a temporary link that is clicked by code
    downloadFile = (fileName, text) => {
        const blob = new Blob([text], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = fileName;
        link.click();
        // Free the memory a little later, so the download can start first
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    };

    // --- Messages ---

    showStatus = (message, isError = false) => {
        this.statusNode.textContent = message;
        this.statusNode.classList.toggle("admin-status--error", isError);
    };
}

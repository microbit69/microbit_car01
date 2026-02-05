sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/MessageBox",
    "sap/m/MessageToast",
    "sap/m/Dialog",
    "sap/m/Button",
    "sap/m/Label",
    "sap/m/Input",
    "sap/m/Select",
    "sap/ui/core/Item",
    "sap/ui/layout/form/SimpleForm"
], function (Controller, JSONModel, Filter, FilterOperator, MessageBox, MessageToast,
             Dialog, Button, Label, Input, Select, Item, SimpleForm) {
    "use strict";

    return Controller.extend("ui5app.controller.App", {

        onInit: function () {
            this._updateProductCount();
        },

        formatStatus: function (stock) {
            var oBundle = this.getView().getModel("i18n").getResourceBundle();
            if (stock > 10) {
                return oBundle.getText("statusAvailable");
            } else if (stock > 0) {
                return oBundle.getText("statusLow");
            }
            return oBundle.getText("statusOutOfStock");
        },

        formatStatusState: function (stock) {
            if (stock > 10) {
                return "Success";
            } else if (stock > 0) {
                return "Warning";
            }
            return "Error";
        },

        onSearch: function (oEvent) {
            var sQuery = oEvent.getParameter("newValue");
            var aFilters = [];

            if (sQuery) {
                aFilters.push(new Filter({
                    filters: [
                        new Filter("Name", FilterOperator.Contains, sQuery),
                        new Filter("Category", FilterOperator.Contains, sQuery)
                    ],
                    and: false
                }));
            }

            var oTable = this.byId("productTable");
            oTable.getBinding("items").filter(aFilters);
        },

        onTabSelect: function (oEvent) {
            var sKey = oEvent.getParameter("key");
            var oTable = this.byId("productTable");
            var aFilters = [];

            if (sKey === "available") {
                aFilters.push(new Filter("Stock", FilterOperator.GT, 0));
            } else if (sKey === "outOfStock") {
                aFilters.push(new Filter("Stock", FilterOperator.EQ, 0));
            }

            oTable.getBinding("items").filter(aFilters);
        },

        onItemPress: function (oEvent) {
            var oItem = oEvent.getSource().getBindingContext().getObject();
            MessageBox.information(
                "Produkt: " + oItem.Name + "\n" +
                "Kategorie: " + oItem.Category + "\n" +
                "Preis: " + oItem.Price + " EUR\n" +
                "Bestand: " + oItem.Stock + " Stück\n" +
                "Beschreibung: " + oItem.Description,
                { title: oItem.Name }
            );
        },

        onAddProduct: function () {
            var oView = this.getView();
            var that = this;

            var oDialog = new Dialog({
                title: "Neues Produkt hinzufügen",
                contentWidth: "400px",
                content: new SimpleForm({
                    editable: true,
                    content: [
                        new Label({ text: "Name", required: true }),
                        new Input({ id: "inputName" }),
                        new Label({ text: "Kategorie" }),
                        new Select({ id: "selectCategory", items: [
                            new Item({ key: "Elektronik", text: "Elektronik" }),
                            new Item({ key: "Software", text: "Software" }),
                            new Item({ key: "Zubehör", text: "Zubehör" }),
                            new Item({ key: "Sonstiges", text: "Sonstiges" })
                        ]}),
                        new Label({ text: "Preis (EUR)" }),
                        new Input({ id: "inputPrice", type: "Number" }),
                        new Label({ text: "Bestand" }),
                        new Input({ id: "inputStock", type: "Number" })
                    ]
                }),
                beginButton: new Button({
                    text: "Hinzufügen",
                    type: "Emphasized",
                    press: function () {
                        var sName = sap.ui.getCore().byId("inputName").getValue();
                        if (!sName) {
                            MessageToast.show("Bitte Name eingeben");
                            return;
                        }

                        var oModel = oView.getModel();
                        var aProducts = oModel.getProperty("/Products");
                        var sId = "PROD-" + String(aProducts.length + 1).padStart(3, "0");

                        aProducts.push({
                            ProductId: sId,
                            Name: sName,
                            Category: sap.ui.getCore().byId("selectCategory").getSelectedKey(),
                            Price: parseFloat(sap.ui.getCore().byId("inputPrice").getValue()) || 0,
                            Stock: parseInt(sap.ui.getCore().byId("inputStock").getValue(), 10) || 0,
                            Description: ""
                        });

                        oModel.setProperty("/Products", aProducts);
                        that._updateProductCount();
                        MessageToast.show("Produkt '" + sName + "' hinzugefügt");
                        oDialog.close();
                    }
                }),
                endButton: new Button({
                    text: "Abbrechen",
                    press: function () {
                        oDialog.close();
                    }
                }),
                afterClose: function () {
                    oDialog.destroy();
                }
            });

            oDialog.open();
        },

        onDeleteProduct: function (oEvent) {
            var oContext = oEvent.getSource().getBindingContext();
            var sName = oContext.getProperty("Name");
            var sPath = oContext.getPath();
            var oModel = this.getView().getModel();
            var that = this;

            MessageBox.confirm("Möchten Sie '" + sName + "' wirklich löschen?", {
                title: "Produkt löschen",
                onClose: function (oAction) {
                    if (oAction === MessageBox.Action.OK) {
                        var aProducts = oModel.getProperty("/Products");
                        var iIndex = parseInt(sPath.split("/").pop(), 10);
                        aProducts.splice(iIndex, 1);
                        oModel.setProperty("/Products", aProducts);
                        that._updateProductCount();
                        MessageToast.show("'" + sName + "' gelöscht");
                    }
                }
            });
        },

        _updateProductCount: function () {
            var oModel = this.getView().getModel();
            if (oModel) {
                var aProducts = oModel.getProperty("/Products");
                if (aProducts) {
                    oModel.setProperty("/ProductCount", aProducts.length);
                }
            }
        }
    });
});

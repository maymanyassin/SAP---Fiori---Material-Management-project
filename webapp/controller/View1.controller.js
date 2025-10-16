sap.ui.define([
  "sap/ui/core/mvc/Controller",
  "sap/ui/core/Fragment",
  "sap/ui/model/json/JSONModel",
  "sap/m/MessageToast",
  "sap/m/Table",
  "sap/m/Column",
  "sap/m/ColumnListItem",
  "sap/m/Label",
  "sap/m/Text",
  "sap/m/Button",
  "sap/m/Dialog",
  "sap/m/HBox",
  "sap/m/Dialog",
  "sap/m/HBox"
], function (
  Controller, Fragment, JSONModel, MessageToast,
  Table, Column, ColumnListItem, Label, Text, Button, Dialog, HBox
) {
  "use strict";

  return Controller.extend("mohamed.sap.com.project2.controller.View1", {

    onInit: function () {
      // Material form model
      const oFormModel = new JSONModel({
        materialNumber: "",
        materialType: "",
        description: "",
        uom: "",
        plant: ""
      });
      this.getView().setModel(oFormModel, "material");

      // MARA list model
      const oTableModel = new JSONModel({ materials: [] });
      this.getView().setModel(oTableModel, "mara");

      // Default tab
      this._loadMaterialMaster();   
    },

    onTabSelect: function (oEvent) {
      const key = oEvent.getParameter("key");
      const contentBox = this.byId("contentBox");
      contentBox.removeAllItems();

      switch (key) {
        case "material":
          this._loadMaterialMaster();
          break;
        case "pr":
          this._loadPurchaseRequisition();
          break;
        case "po":
            this._loadPurchaseOrder();
          break;
      }
    },

    /* ----------------- MATERIAL MASTER ----------------- */

    _loadMaterialMaster: function () {
      const contentBox = this.byId("contentBox");

      if (!this._materialForm) {
        Fragment.load({
          name: "mohamed.sap.com.project2.view.MaterialMaster",
          controller: this
        }).then(oForm => {
          this._materialForm = oForm;
          contentBox.addItem(oForm);
          this._addMaterialTable(contentBox);
        });
      } else {
        contentBox.addItem(this._materialForm);
        this._addMaterialTable(contentBox);
      }
    },

    _addMaterialTable: function (contentBox) {
      if (!this._materialTable) {
        this._materialTable = new Table({
          headerText: "Saved Materials (MARA)",
          columns: [
            new Column({ header: new Label({ text: "Material No." }) }),
            new Column({ header: new Label({ text: "Type" }) }),
            new Column({ header: new Label({ text: "Description" }) }),
            new Column({ header: new Label({ text: "UoM" }) }),
            new Column({ header: new Label({ text: "Plant" }) }),
            new Column({ header: new Label({ text: "Actions" }) })
          ],
          items: {
            path: "mara>/materials",
            template: new ColumnListItem({
              cells: [
                new Text({ text: "{mara>materialNumber}" }),
                new Text({ text: "{mara>materialType}" }),
                new Text({ text: "{mara>description}" }),
                new Text({ text: "{mara>uom}" }),
                new Text({ text: "{mara>plant}" }),
                new HBox({
                  items: [
                    new Button({
                      text: "Edit",
                      type: "Emphasized",
                      press: this.onEditMaterial.bind(this)
                    }),
                    new Button({
                      text: "Delete",
                      type: "Reject",
                      press: this.onDeleteMaterial.bind(this)
                    })
                  ]
                })
              ]
            })
          }
        });
      }
      contentBox.addItem(this._materialTable);
    },

    onSaveMaterial: function () {
      const oFormModel = this.getView().getModel("material");
      const oTableModel = this.getView().getModel("mara");

      const newMaterial = Object.assign({}, oFormModel.getData());
      if (!newMaterial.materialNumber) {
        MessageToast.show("Please enter a Material Number!");
        return;
      }

      let aMaterials = oTableModel.getProperty("/materials");

      if (this._editIndex !== undefined) {
        // update
        aMaterials[this._editIndex] = newMaterial;
        MessageToast.show("Material updated in MARA (simulation)");
        this._editIndex = undefined;
      } else {
        // create
        aMaterials.push(newMaterial);
        MessageToast.show("Material saved in MARA (simulation)");
      }

      oTableModel.setProperty("/materials", aMaterials);

      // reset form
      oFormModel.setData({
        materialNumber: "",
        materialType: "",
        description: "",
        uom: "",
        plant: ""
      });
    },

    onDeleteMaterial: function (oEvent) {
      const oTableModel = this.getView().getModel("mara");
      // Button -> HBox -> ColumnListItem
      const oCli = oEvent.getSource().getParent().getParent();
      const oCtx = oCli.getBindingContext("mara");
      const iIndex = parseInt(oCtx.getPath().split("/").pop(), 10);

      const aMaterials = oTableModel.getProperty("/materials");
      aMaterials.splice(iIndex, 1);
      oTableModel.setProperty("/materials", aMaterials);

      MessageToast.show("Material deleted from MARA (simulation)");
    },

    onEditMaterial: function (oEvent) {
      const oFormModel = this.getView().getModel("material");
      const oTableModel = this.getView().getModel("mara");
      // Button -> HBox -> ColumnListItem
      const oCli = oEvent.getSource().getParent().getParent();
      const oCtx = oCli.getBindingContext("mara");
      const iIndex = parseInt(oCtx.getPath().split("/").pop(), 10);

      const aMaterials = oTableModel.getProperty("/materials");
      const oMaterial = Object.assign({}, aMaterials[iIndex]);

      this._editIndex = iIndex;
      oFormModel.setData(oMaterial);

      MessageToast.show("Editing Material " + oMaterial.materialNumber);
    },

    /* ----------------- PURCHASE REQUISITION ----------------- */

    _loadPurchaseRequisition: function () {
      const contentBox = this.byId("contentBox");

      if (!this._prForm) {
        // PR entry model
        const oPRModel = new JSONModel({
          requestor: "",
          docDate: "",
          plant: "",
          items: []
        });
        this.getView().setModel(oPRModel, "pr");

        // PR list model
        const oPRListModel = new JSONModel({ requisitions: [] });
        this.getView().setModel(oPRListModel, "prList");

        // Load PR fragment
        Fragment.load({
          name: "mohamed.sap.com.project2.view.PurchaseRequisition",
          controller: this
        }).then(oPR => {
          this._prForm = oPR;
          contentBox.addItem(oPR);
        });
      } else {
        contentBox.addItem(this._prForm);
      }
    },

    onAddPRItem: function () {
      const oModel = this.getView().getModel("pr");
      const aItems = oModel.getProperty("/items");
      aItems.push({ material: "", quantity: "", uom: "", deliveryDate: "" });
      oModel.refresh();
    },

 /* ----------------- PURCHASE REQUISITION: Edit / Delete / View / Convert ----------------- */

onEditPR: function (oEvent) {
  const oCtx = oEvent.getSource().getParent().getParent().getBindingContext("prList"); // Button->HBox->CLI
  const oPR = oCtx.getObject();
  const iIndex = parseInt(oCtx.getPath().split("/").pop(), 10);

  // load into form model for editing
  const oPRModel = this.getView().getModel("pr");
  // deep copy to avoid live-binding changes before save
  oPRModel.setData({
    requestor: oPR.requestor,
    docDate: oPR.docDate,
    plant: oPR.plant,
    items: JSON.parse(JSON.stringify(oPR.items))
  });

  this._editPRIndex = iIndex;
  sap.m.MessageToast.show("Editing " + oPR.prNumber);
},

onDeletePR: function (oEvent) {
  const oPRListModel = this.getView().getModel("prList");
  const oCtx = oEvent.getSource().getParent().getParent().getBindingContext("prList"); // Button->HBox->CLI
  const iIndex = parseInt(oCtx.getPath().split("/").pop(), 10);

  const aRequisitions = oPRListModel.getProperty("/requisitions");
  const removed = aRequisitions.splice(iIndex, 1);
  oPRListModel.setProperty("/requisitions", aRequisitions);

  // If we were editing this PR, reset edit mode
  if (this._editPRIndex === iIndex) {
    this._editPRIndex = undefined;
    this.getView().getModel("pr").setData({ requestor:"", docDate:"", plant:"", items:[] });
  }

  sap.m.MessageToast.show((removed[0]?.prNumber || "PR") + " deleted");
},

// (You already have onViewPRItems from previous step)

            onSavePR: function () {
            const oPR = this.getView().getModel("pr").getData();
            const oPRListModel = this.getView().getModel("prList");

            if (!oPR.requestor || !oPR.plant) {
                sap.m.MessageToast.show("Please fill header details!");
                return;
            }
            if (!oPR.items || oPR.items.length === 0) {
                sap.m.MessageToast.show("Please add at least one item!");
                return;
            }

            const aRequisitions = oPRListModel.getProperty("/requisitions");

            if (this._editPRIndex !== undefined) {
                // update existing
                const old = aRequisitions[this._editPRIndex];
                const updated = {
                prNumber: old.prNumber,
                requestor: oPR.requestor,
                plant: oPR.plant,
                docDate: oPR.docDate,
                itemCount: oPR.items.length,
                items: JSON.parse(JSON.stringify(oPR.items))
                };
                aRequisitions[this._editPRIndex] = updated;
                oPRListModel.setProperty("/requisitions", aRequisitions);
                this._editPRIndex = undefined;
                sap.m.MessageToast.show(updated.prNumber + " updated");
            } else {
                // create new
                const newPR = {
                prNumber: "PR" + String(aRequisitions.length + 1).padStart(4, "0"),
                requestor: oPR.requestor,
                plant: oPR.plant,
                docDate: oPR.docDate,
                itemCount: oPR.items.length,
                items: JSON.parse(JSON.stringify(oPR.items))
                };
                aRequisitions.push(newPR);
                oPRListModel.setProperty("/requisitions", aRequisitions);
                sap.m.MessageToast.show("PR " + newPR.prNumber + " saved");
            }

            // reset form
            this.getView().getModel("pr").setData({ requestor:"", docDate:"", plant:"", items:[] });
            },

            onConvertPRToPO: function (oEvent) {
            // ensure PO list model exists
            if (!this.getView().getModel("poList")) {
                this.getView().setModel(new sap.ui.model.json.JSONModel({ pos: [] }), "poList");
            }
            const oPOListModel = this.getView().getModel("poList");

            // Source PR
            const oCtx = oEvent.getSource().getParent().getParent().getBindingContext("prList"); // Button->HBox->CLI
            const oPR = oCtx.getObject();

            // Create PO from PR
            const aPOs = oPOListModel.getProperty("/pos");
            const newPO = {
                poNumber: "PO" + String(aPOs.length + 1).padStart(4, "0"),
                sourcePR: oPR.prNumber,
                plant: oPR.plant,
                docDate: oPR.docDate,
                itemCount: oPR.itemCount,
                items: JSON.parse(JSON.stringify(oPR.items))
            };

            aPOs.push(newPO);
            oPOListModel.setProperty("/pos", aPOs);

            sap.m.MessageToast.show(newPO.poNumber + " created from " + oPR.prNumber);

            // Optional: navigate to PO tab immediately
            const oTabs = this.byId("mmTabs");
            if (oTabs) {
                oTabs.setSelectedKey("po");
                this.onTabSelect({ getParameter: () => "po" });
            }
            },


    //  View PR Items dialog
    onViewPRItems: function (oEvent) {
      const oCtx = oEvent.getSource().getParent().getBindingContext("prList");
      const oPR = oCtx.getObject(); // selected PR

      if (!this._prItemsDialog) {
        this._prItemsDialog = new Dialog({
          title: "Purchase Requisition Items",
          contentWidth: "600px",
          contentHeight: "400px",
          resizable: true,
          draggable: true,
          content: [
            new Table({
              columns: [
                new Column({ header: new Label({ text: "Material" }) }),
                new Column({ header: new Label({ text: "Quantity" }) }),
                new Column({ header: new Label({ text: "UoM" }) }),
                new Column({ header: new Label({ text: "Delivery Date" }) })
              ],
              items: {
                path: "selectedPR>/items",
                template: new ColumnListItem({
                  cells: [
                    new Text({ text: "{selectedPR>material}" }),
                    new Text({ text: "{selectedPR>quantity}" }),
                    new Text({ text: "{selectedPR>uom}" }),
                    new Text({ text: "{selectedPR>deliveryDate}" })
                  ]
                })
              }
            })
          ],
          beginButton: new Button({
            text: "Close",
            press: function () { this._prItemsDialog.close(); }.bind(this)
          })
        });
        this.getView().addDependent(this._prItemsDialog);
      }

      // set dialog model and open
      const oSelModel = new JSONModel(oPR);
      this._prItemsDialog.setModel(oSelModel, "selectedPR");
      this._prItemsDialog.open();
    },


    /* ----------------- PURCHASE ORDER TAB ----------------- */
    _loadPurchaseOrder: function () {
    const contentBox = this.byId("contentBox");

    // ensure PO list model exists
    if (!this.getView().getModel("poList")) {
        this.getView().setModel(new sap.ui.model.json.JSONModel({ pos: [] }), "poList");
    }

    if (!this._poView) {
        Fragment.load({
        name: "mohamed.sap.com.project2.view.PurchaseOrder",
        controller: this
        }).then(oPO => {
        this._poView = oPO;
        contentBox.addItem(oPO);
        });
    } else {
        contentBox.addItem(this._poView);
    }
    },
        // View PO Items dialog
    onViewPOItems: function (oEvent) {
      const oCtx = oEvent.getSource().getParent().getParent().getBindingContext("poList"); // Button->HBox->CLI
      const oPO = oCtx.getObject();

      if (!this._poItemsDialog) {
        this._poItemsDialog = new Dialog({
          title: "Purchase Order Items",
          contentWidth: "600px",
          contentHeight: "400px",
          resizable: true,
          draggable: true,
          content: [
            new sap.m.Table({
              columns: [
                new sap.m.Column({ header: new sap.m.Label({ text: "Material" }) }),
                new sap.m.Column({ header: new sap.m.Label({ text: "Quantity" }) }),
                new sap.m.Column({ header: new sap.m.Label({ text: "UoM" }) }),
                new sap.m.Column({ header: new sap.m.Label({ text: "Delivery Date" }) })
              ],
              items: {
                path: "selectedPO>/items",
                template: new sap.m.ColumnListItem({
                  cells: [
                    new sap.m.Text({ text: "{selectedPO>material}" }),
                    new sap.m.Text({ text: "{selectedPO>quantity}" }),
                    new sap.m.Text({ text: "{selectedPO>uom}" }),
                    new sap.m.Text({ text: "{selectedPO>deliveryDate}" })
                  ]
                })
              }
            })
          ],
          beginButton: new sap.m.Button({
            text: "Close",
            press: function () { this._poItemsDialog.close(); }.bind(this)
          })
        });
        this.getView().addDependent(this._poItemsDialog);
      }

      // assign selected PO as dialog model and open
      const oSel = new sap.ui.model.json.JSONModel(oPO);
      this._poItemsDialog.setModel(oSel, "selectedPO");
      this._poItemsDialog.open();
    },

    //  Delete PO
    onDeletePO: function (oEvent) {
      const oPOListModel = this.getView().getModel("poList");
      if (!oPOListModel) {
        sap.m.MessageToast.show("No PO list model found");
        return;
      }

      const oCtx = oEvent.getSource().getParent().getParent().getBindingContext("poList"); // Button->HBox->CLI
      const iIndex = parseInt(oCtx.getPath().split("/").pop(), 10);
      const aPOs = oPOListModel.getProperty("/pos");
      const removed = aPOs.splice(iIndex, 1);
      oPOListModel.setProperty("/pos", aPOs);

      sap.m.MessageToast.show((removed[0]?.poNumber || "PO") + " deleted");
    }



  });
});

"use client";

import { useEffect, useRef, useState } from "react";

import { DataTable } from "primereact/datatable";
import { Column, ColumnEditorOptions } from "primereact/column";
import { InputText } from "primereact/inputtext";
import { InputNumber } from "primereact/inputnumber";
import { ContextMenu } from "primereact/contextmenu";

import { Expense } from "@database/prisma/generated/client";

import useStore from "@/services/statemanager/store";
import { formatCurrency, formatDate } from "@utils/utils";
import LoadingComponent from "@/components/LoadingComponent";
import ExpenseCloneDialog from "@components/ExpenseCloneDialog";
import ExpenseInput from "@/components/ExpenseInput";

import styles from "./expensesPage.module.css";
import { Tag } from "primereact/tag";

export default function ExpensesPage({ userId }: { userId?: number }) {
  const [multipleSelection, setMultipleSelection] = useState<Expense[]>([]);

  const contextMenu = useRef<ContextMenu | null>(null);

  const [cloneDialogVisible, setCloneDialogVisible] = useState(false);
  const [selectedExpenseFromContextMenu, setSelectedExpenseFromContextMenu] =
    useState<Expense | null>(null);

  const userExpenses = useStore((state) =>
    state.userExpenses.get(userId ?? -1),
  );
  const commonExpenses = useStore((state) => state.commonExpenses);
  const expenses = userId ? userExpenses : commonExpenses;

  const loading = useStore((state) => state.loading);

  const fetchExpenses = useStore((state) => state.fetchExpenses);
  const addExpense = useStore((state) => state.addExpense);
  const updateExpense = useStore((state) => state.updateExpense);
  const deleteExpenses = useStore((state) => state.deleteExpenses);

  useEffect(() => {
    fetchExpenses(userId ?? null);
  }, []);

  const textEditor = (options: ColumnEditorOptions) => {
    return (
      <InputText
        value={options.value}
        onChange={(e) =>
          options.editorCallback
            ? options.editorCallback(e.target.value)
            : undefined
        }
      />
    );
  };

  const priceEditor = (options: ColumnEditorOptions) => {
    return (
      <InputNumber
        mode="currency"
        currency="EUR"
        locale="fr-FR"
        value={options.value}
        onChange={(e) =>
          options.editorCallback ? options.editorCallback(e.value) : undefined
        }
      />
    );
  };

  /**
   * Creates a new expense with the same properties as the original one, but with a different amount (repartition).
   * The original expense is updated to have the remaining amount.
   * @param originalExpense
   * @param amount
   */
  const handleSplitClone = async (originalExpense: Expense, amount: number) => {
    const newExpense = {
      ...originalExpense,
      amount: originalExpense.amount - amount,
    };
    const splitExpense = {
      ...originalExpense,
      amount: amount,
    };

    /** TODO: Assuming addExpense does not throw an error, but it
     * might be better to handle errors here before updating... */
    await addExpense(splitExpense);
    await updateExpense(newExpense);
  };

  return (
    <div className={styles.page}>
      <ExpenseCloneDialog
        visible={cloneDialogVisible}
        sourceAmount={selectedExpenseFromContextMenu?.amount ?? 0}
        expenseName={selectedExpenseFromContextMenu?.title ?? "Dépense"}
        onHide={() => {
          setCloneDialogVisible(false);
          setSelectedExpenseFromContextMenu(null);
        }}
        onClone={() => {
          if (selectedExpenseFromContextMenu) {
            addExpense(selectedExpenseFromContextMenu);
          }
        }}
        onSplit={async (amount) => {
          if (selectedExpenseFromContextMenu) {
            handleSplitClone(selectedExpenseFromContextMenu, amount);
          }
        }}
      />
      <ContextMenu
        model={[
          {
            label: "Mensualiser",
            icon: "pi pi-calendar-plus",
            command: () => {
              selectedExpenseFromContextMenu &&
                updateExpense({
                  ...selectedExpenseFromContextMenu,
                  isPlanned: !selectedExpenseFromContextMenu.isPlanned,
                });
            },
          },
          {
            label: "Modifier",
            icon: "pi pi-pencil",
            command: () => {
              /* TODO: Move modify logic here */
            },
          },
          {
            label: "Cloner...",
            icon: "pi pi-copy",
            command: () => setCloneDialogVisible(true),
          },
          {
            label: "Supprimer",
            icon: "pi pi-trash",
            command: () =>
              selectedExpenseFromContextMenu &&
              deleteExpenses([selectedExpenseFromContextMenu.id]),
          },
        ]}
        ref={contextMenu}
      />
      <ExpenseInput
        userId={userId}
        toDeleteSelection={multipleSelection}
        onSelectionDeleted={() => setMultipleSelection([])}
      />
      {loading ? (
        <LoadingComponent />
      ) : (
        <DataTable
          value={expenses}
          className={styles.dataTable}
          selectionMode={"checkbox"}
          selection={multipleSelection}
          onSelectionChange={(e) => setMultipleSelection(e.value)}
          editMode="row"
          onRowEditComplete={(e) => {
            const updatedExpense = e.newData as Expense;
            updateExpense(updatedExpense);
          }}
        >
          <Column selectionMode="multiple" />
          <Column field="title" header="Nom" editor={textEditor} />
          <Column
            field="amount"
            header="Montant"
            editor={priceEditor}
            body={({ amount }: Expense) => formatCurrency(amount)}
          />
          <Column
            field="date"
            header="Date"
            body={({ creationDate, isPlanned }: Expense) =>
              isPlanned ? (
                <Tag severity={"success"} value="Mensualisée" />
              ) : (
                formatDate(creationDate)
              )
            }
          />
          <Column
            body={(expense: Expense) => (
              <span
                className="pi pi-ellipsis-v"
                onClick={(e) => {
                  if (contextMenu.current) {
                    setSelectedExpenseFromContextMenu(expense);
                    contextMenu.current.show(e);
                  }
                }}
              ></span>
            )}
          />
          {/** Move edition to context menu */}
          <Column rowEditor />
        </DataTable>
      )}
    </div>
  );
}

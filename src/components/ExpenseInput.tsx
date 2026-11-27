"use client";

import { useRef, useState } from "react";

import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";

import { Expense } from "@database/prisma/generated/client";

import useStore from "@/services/statemanager/store";

import { StyledCurrencyInput } from "./StyledCurrencyInput";
import styles from "./expenseInput.module.css";
import { InputSwitch } from "primereact/inputswitch";

export interface ExpenseInputProps {
  userId?: number;
  toDeleteSelection?: Expense[];
  onSelectionDeleted?: (ids: string[]) => void;
}

export default function ExpenseInput({
  userId,
  toDeleteSelection,
  onSelectionDeleted,
}: ExpenseInputProps) {
  const addExpense = useStore((state) => state.addExpense);
  const deleteExpenses = useStore((state) => state.deleteExpenses);

  const formRef = useRef<HTMLFormElement>(null);
  const titleInputRef = useRef<HTMLInputElement>(null);
  const [newExpense, setNewExpense] = useState({
    title: "",
    amount: 0.0,
    isPlanned: false,
  });

  const addNewExpense = async () => {
    const { title, amount, isPlanned } = newExpense;
    if (!newExpense.title.length) {
      console.error("New expense has no title name");
      return;
    }

    await addExpense({ title, amount, isPlanned, userId: userId ?? null });
    cleanup();
  };

  const deleteSelectedExpenses = async () => {
    if (!toDeleteSelection?.length) return;
    const ids = toDeleteSelection.map((e) => e.id);
    const result = await deleteExpenses(ids);
    if (result && onSelectionDeleted) onSelectionDeleted(ids);
  };

  const cleanup = () => {
    formRef.current?.reset();
    setNewExpense({ title: "", amount: 0.0, isPlanned: false });
    titleInputRef.current?.focus();
  };

  return (
    <form
      ref={formRef}
      className={styles.addExpenseContainer}
      action={addNewExpense}
    >
      <InputText
        ref={titleInputRef}
        className={styles.expenseInputItem}
        name="title"
        placeholder="Nom de la dépense"
        onChange={(e) =>
          setNewExpense((previous) => ({
            ...previous,
            title: e.target.value,
          }))
        }
        required
      />
      {/** InputNumber does not handle decimal input intuitively on some mobile browsers */}
      <StyledCurrencyInput
        className={styles.expenseInputItem}
        name="amount"
        onValueChange={(_, __, values) =>
          setNewExpense((previous) => ({
            ...previous,
            amount: values?.float ?? 0.0,
          }))
        }
        required
      />
      <div className={styles.plannedControl}>
        <label htmlFor="isPlanned">Mensualisée ? (ex. Assurance)</label>
        <InputSwitch
          inputId="isPlanned"
          name="isPlanned"
          onChange={(e) =>
            setNewExpense((previous) => ({
              ...previous,
              isPlanned: Boolean(e.value),
            }))
          }
          checked={newExpense.isPlanned}
        />
      </div>
      <div className={styles.expenseActions}>
        <Button
          className={styles.addExpenseAction}
          label={"Ajouter"}
          icon="pi pi-plus"
          type="submit"
        />
        <Button
          className={styles.deleteSelectionAction}
          style={{
            visibility: toDeleteSelection?.length ? "initial" : "hidden",
          }}
          label={"Supprimer"}
          icon="pi pi-trash"
          severity="danger"
          type="button"
          onClick={deleteSelectedExpenses}
        />
      </div>
    </form>
  );
}

"use client";

import { useEffect, useState } from "react";
import { Dialog } from "primereact/dialog";
import { RadioButton } from "primereact/radiobutton";
import { InputNumber } from "primereact/inputnumber";
import { Button } from "primereact/button";

import styles from "./expenseCloneDialog.module.css";
import { formatCurrency } from "@/utils/utils";

export type CloneMode = "simple" | "split";

interface ExpenseCloneDialogProps {
  visible: boolean;
  sourceAmount: number;
  expenseName: string;
  onHide: () => void;
  onClone: () => void | Promise<void>;
  onSplit: (amount: number) => void | Promise<void>;
}

export default function ExpenseCloneDialog({
  visible,
  sourceAmount,
  expenseName,
  onHide,
  onClone,
  onSplit,
}: ExpenseCloneDialogProps) {
  const [mode, setMode] = useState<CloneMode>("simple");
  const [amount, setAmount] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      setMode("simple");
      setAmount(null);
      setLoading(false);
    }
  }, [visible]);

  const remainingAmount = sourceAmount - (amount ?? 0);

  const isValid =
    amount !== null &&
    Number.isFinite(amount) &&
    amount > 0 &&
    amount < sourceAmount;

  const handleConfirm = async () => {
    if (loading) return;
    if (mode === "split" && !isValid) return;

    setLoading(true);

    try {
      if (mode === "simple") {
        await onClone();
      } else if (amount !== null) {
        await onSplit(amount);
      }

      onHide();
    } catch (error) {
      console.error("Erreur lors du clonage :", error);
    } finally {
      setLoading(false);
    }
  };

  const sourceOverview = (
    <div className={styles.clone_source}>
      <div className={styles.clone_source_icon}>
        <i className="pi pi-wallet" />
      </div>

      <div className={styles.clone_source_info}>
        <span className={styles.clone_source_label}>Dépense source</span>
        <strong>{expenseName}</strong>
      </div>

      <div className={styles.clone_source_amount}>
        {formatCurrency(sourceAmount)}
      </div>
    </div>
  );

  const header = (
    <div className={styles.clone_header}>
      <div className={styles.clone_header_icon}>
        <i className="pi pi-clone" />
      </div>

      <div>
        <div className={styles.clone_title}>Cloner une dépense</div>
        <div className={styles.clone_subtitle}>
          Créer une copie ou répartir le montant
        </div>
      </div>
    </div>
  );

  const footer = (
    <div className={styles.clone_footer}>
      <Button
        label="Annuler"
        outlined
        severity="secondary"
        onClick={onHide}
        disabled={loading}
        className={styles.clone_cancel_button}
      />

      <Button
        label={mode === "simple" ? "Cloner" : "Diviser et cloner"}
        icon="pi pi-clone"
        onClick={handleConfirm}
        loading={loading}
        disabled={mode === "split" && !isValid}
        className={styles.clone_confirm_button}
      />
    </div>
  );

  const renderSplitForm = () => (
    <div className={styles.clone_split_content}>
      <label className={styles.clone_amount_label}>Montant à transférer</label>

      <InputNumber
        value={amount}
        onChange={(e) => setAmount(e.value ?? null)}
        onValueChange={(e) => setAmount(e.value ?? null)}
        mode="currency"
        currency={"EUR"}
        locale="fr-FR"
        min={0}
        max={sourceAmount}
        className={styles.clone_amount_input}
        inputClassName={styles.clone_amount_field}
        placeholder="Saisir un montant"
        disabled={loading}
      />

      <div className={styles.clone_summary}>
        <div className={styles.clone_summary_item}>
          <span>Montant initial</span>
          <strong>{formatCurrency(sourceAmount)}</strong>
        </div>

        <i className={`pi pi-arrow-right ${styles.clone_summary_arrow}`} />

        <div className={styles.clone_summary_item}>
          <span>Montant restant</span>
          <strong className={styles.clone_positive}>
            {formatCurrency(Math.max(0, remainingAmount))}
          </strong>
        </div>
      </div>

      <div className={styles.clone_transfer_info}>
        <i className="pi pi-info-circle" />
        <span>Une nouvelle dépense sera créée avec le montant renseigné.</span>
      </div>

      {amount !== null && !isValid && (
        <div className={styles.clone_error}>
          Le montant doit être strictement supérieur à 0 et inférieur à la
          dépense source.
        </div>
      )}
    </div>
  );

  return (
    <Dialog
      visible={visible}
      onHide={onHide}
      header={header}
      footer={footer}
      modal
      draggable={false}
      resizable={false}
      closable={!loading}
      closeOnEscape={!loading}
      dismissableMask={!loading}
      className={styles.expense_clone_dialog}
      breakpoints={{
        "640px": "calc(100vw - 24px)",
      }}
      style={{ width: "620px" }}
    >
      <div className={styles.clone_content}>
        {sourceOverview}

        <div className={styles.clone_section_title}>
          Que souhaitez-vous faire ?
        </div>

        {/* Clonage simple */}
        <div
          className={`${styles.clone_option} ${mode === "simple" ? styles.clone_option_selected : ""}`}
          onClick={() => setMode("simple")}
        >
          <RadioButton
            inputId="clone-simple"
            name="cloneMode"
            value="simple"
            checked={mode === "simple"}
            onChange={() => setMode("simple")}
          />

          <label htmlFor="clone-simple">
            <strong>Cloner à l'identique</strong>
            <span>
              Créer une copie avec le même montant sans modifier la dépense
              initiale.
            </span>
          </label>

          <i className={`pi pi-copy ${styles.clone_option_icon}`} />
        </div>

        {/* Division */}
        <div
          className={`${styles.clone_option} ${mode === "split" ? styles.clone_option_selected : ""}`}
          onClick={() => setMode("split")}
        >
          <RadioButton
            inputId="clone-split"
            name="cloneMode"
            value="split"
            checked={mode === "split"}
            onChange={() => setMode("split")}
          />

          <label htmlFor="clone-split">
            <strong>Diviser la dépense</strong>
            <span>
              Créer une nouvelle dépense et déduire son montant de la dépense
              source.
            </span>
          </label>

          <i className={`pi pi-chart-pie ${styles.clone_option_icon}`} />
        </div>

        {/* Formulaire de division */}
        {mode === "split" && renderSplitForm()}
      </div>
    </Dialog>
  );
}

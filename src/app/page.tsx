"use client";

import { TabView, TabPanel } from "primereact/tabview";

import ExpensesPage from "@/components/ExpensesPage";

import styles from "./page.module.css";

export default function Home() {
  return (
    <div className={styles.page}>
      <TabView>
        <TabPanel header="Romy" contentClassName={styles.fullWidthTabPanel}>
          <ExpensesPage userId={2} />
        </TabPanel>
        <TabPanel header="Anthony" contentClassName={styles.fullWidthTabPanel}>
          <ExpensesPage userId={1} />
        </TabPanel>
        <TabPanel header="Commun" contentClassName={styles.fullWidthTabPanel}>
          <ExpensesPage />
        </TabPanel>
      </TabView>
    </div>
  );
}

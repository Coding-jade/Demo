import { useState } from "react";
import "./App.css";
import LoginScreen from "./LoginScreen";
import HomeScreen from "./HomeScreen";
import MakeSale from "./MakeSale";
import ReceiptList from "./ReceiptList";
import { ReceiveItems, RestockItems, ReceiveHistory } from "./StockPages";
import ItemList from "./ItemList";
import { CategoryList, CustomerList } from "./ListPages";
import EndOfDay from "./EndOfDay";
import EmployeeList from "./EmployeeList";
import ReportsScreen from "./ReportsScreen";

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [activeTab, setActiveTab] = useState("Home");
  const [selectedAction, setSelectedAction] = useState(null);
  const [clockedIn, setClockedIn] = useState(true);

  const [items, setItems] = useState([
    {
      id: 1,
      name: "Framed art",
      sku: "ART-01",
      category: "Decor",
      stock: 15,
      price: 30,
      cost: 18,
      reorder: 5,
    },
    {
      id: 2,
      name: "Wireless Mouse",
      sku: "ELC-02",
      category: "Electronics",
      stock: 24,
      price: 25,
      cost: 14,
      reorder: 8,
    },
    {
      id: 3,
      name: "USB-C Cable",
      sku: "ACC-03",
      category: "Accessories",
      stock: 5,
      price: 10,
      cost: 4,
      reorder: 10,
    },
    {
      id: 4,
      name: "Notebook A5",
      sku: "STN-04",
      category: "Stationery",
      stock: 50,
      price: 4,
      cost: 1.5,
      reorder: 15,
    },
  ]);

  const [categories, setCategories] = useState([
    { id: 1, name: "Decor" },
    { id: 2, name: "Electronics" },
    { id: 3, name: "Accessories" },
    { id: 4, name: "Stationery" },
  ]);

  const [customers, setCustomers] = useState([
    { id: 1, name: "Ahmed Mohamed", phone: "063-4421190", balance: 45.0 },
    { id: 2, name: "Hodan Ali", phone: "063-4198821", balance: 0 },
  ]);

  const [employees, setEmployees] = useState([
    {
      id: 1,
      name: "Abdirahman Yusuf",
      role: "Owner",
      username: "admin",
      password: "123",
      perms: {
        makeSale: true,
        receive: true,
        restock: true,
        reports: true,
        eod: true,
      },
    },
    {
      id: 2,
      name: "Sahra Hassan",
      role: "Cashier",
      username: "sahra",
      password: "456",
      perms: {
        makeSale: true,
        receive: false,
        restock: false,
        reports: false,
        eod: false,
      },
    },
  ]);

  const [cart, setCart] = useState([
    { id: 1, name: "Framed art", qty: 2, price: 30 },
  ]);
  const [heldReceipts, setHeldReceipts] = useState([
    {
      id: 102,
      date: "1/04/2024",
      total: 90,
      items: [{ id: 1, name: "Framed art", qty: 3, price: 30 }],
    },
  ]);
  const [salesHistory, setSalesHistory] = useState([
    {
      id: 201,
      date: "12/05/2024",
      method: "Zaad",
      total: 98.26,
      items: [
        { id: 2, name: "Wireless Mouse", qty: 3, price: 25 },
        { id: 3, name: "USB-C Cable", qty: 2, price: 11.63 },
      ],
    },
    {
      id: 202,
      date: "1/04/2024",
      method: "Cash",
      total: 90,
      items: [{ id: 1, name: "Framed art", qty: 3, price: 30 }],
    },
  ]);
  const [receiveHistory, setReceiveHistory] = useState([
    {
      id: 301,
      date: "10/05/2024",
      total: 280,
      items: [{ id: 2, name: "Wireless Mouse", qty: 20, cost: 14 }],
    },
  ]);

  const [seenCounts, setSeenCounts] = useState({
    sales: 0,
    held: 0,
    receive: 0,
  });

  if (!currentUser) {
    return (
      <LoginScreen
        employees={employees}
        onLogin={(emp) => {
          setCurrentUser(emp);
          setActiveTab("Home");
          setSelectedAction(null);
        }}
      />
    );
  }

  const todayStr = new Date().toLocaleDateString("en-GB");
  const handleTabSwitch = (tab) => {
    setActiveTab(tab);
    setSelectedAction(null);
  };

  const handleSelectAction = (action) => {
    if (action === "2 - Sales History") {
      setSeenCounts((p) => ({ ...p, sales: salesHistory.length }));
    }
    if (action === "3 - Held Receipt") {
      setSeenCounts((p) => ({ ...p, held: heldReceipts.length }));
    }
    if (action === "8 - Receive History") {
      setSeenCounts((p) => ({ ...p, receive: receiveHistory.length }));
    }
    setSelectedAction(action);
  };

  const handleHoldSale = (total) => {
    setHeldReceipts((prev) => [
      { id: Date.now(), date: todayStr, items: cart, total },
      ...prev,
    ]);
    setCart([]);
    setSelectedAction(null);
  };

  const handleSaveSale = (total, method, customerId, accountAmt) => {
    setItems((prev) =>
      prev.map((inv) => {
        if (inv.type === "service") return inv;
        const soldQty = cart
          .filter(
            (c) =>
              Number(c.id) === Number(inv.id) ||
              c.name.trim().toLowerCase() === inv.name.trim().toLowerCase(),
          )
          .reduce((sum, c) => sum + Number(c.qty || 0), 0);

        return soldQty > 0
          ? { ...inv, stock: Math.max(0, Number(inv.stock) - soldQty) }
          : inv;
      }),
    );

    if (customerId && accountAmt > 0) {
      setCustomers((prev) =>
        prev.map((c) =>
          c.id === customerId ? { ...c, balance: c.balance + accountAmt } : c,
        ),
      );
    }

    setSalesHistory((prev) => [
      {
        id: Date.now(),
        date: todayStr,
        method: method || "Cash",
        items: cart,
        total,
      },
      ...prev,
    ]);
    setCart([]);
    setSelectedAction(null);
  };

  const handleSaveReceive = (receivedList, totalCost) => {
    setItems((prev) =>
      prev.map((inv) => {
        const rec = receivedList.find((r) => r.id === inv.id);
        return rec
          ? { ...inv, stock: inv.stock + rec.qty, cost: rec.cost }
          : inv;
      }),
    );
    setReceiveHistory((prev) => [
      { id: Date.now(), date: todayStr, items: receivedList, total: totalCost },
      ...prev,
    ]);
    setSelectedAction(null);
  };

  const handleQuickRestock = (item, qtyToAdd) => {
    const unitCost =
      item.cost || Math.max(1, Number((item.price * 0.6).toFixed(2)));
    const totalCost = Number((qtyToAdd * unitCost).toFixed(2));

    setItems((prev) =>
      prev.map((inv) =>
        inv.id === item.id ? { ...inv, stock: inv.stock + qtyToAdd } : inv,
      ),
    );

    setReceiveHistory((prev) => [
      {
        id: Date.now(),
        date: todayStr,
        total: totalCost,
        items: [
          { id: item.id, name: item.name, qty: qtyToAdd, cost: unitCost },
        ],
      },
      ...prev,
    ]);
  };

  if (selectedAction === "1 - Make a Sale")
    return (
      <MakeSale
        items={items}
        customers={customers}
        cart={cart}
        setCart={setCart}
        onBack={() => setSelectedAction(null)}
        onHold={handleHoldSale}
        onSave={handleSaveSale}
      />
    );
  if (selectedAction === "2 - Sales History")
    return (
      <ReceiptList
        title="Sales history"
        mode="sales"
        receipts={salesHistory}
        activeTab={activeTab}
        onTabChange={handleTabSwitch}
        onBack={() => setSelectedAction(null)}
      />
    );
  if (selectedAction === "3 - Held Receipt")
    return (
      <ReceiptList
        title="Hold receipt"
        mode="hold"
        receipts={heldReceipts}
        activeTab={activeTab}
        onTabChange={handleTabSwitch}
        onBack={() => setSelectedAction(null)}
        onUnhold={(r) => {
          setCart(r.items);
          setHeldReceipts((p) => p.filter((x) => x.id !== r.id));
          setSeenCounts((p) => ({ ...p, held: Math.max(0, p.held - 1) }));
          setSelectedAction("1 - Make a Sale");
        }}
      />
    );

  if (selectedAction === "4 - End of Day")
    return (
      <EndOfDay
        salesHistory={salesHistory}
        onBack={() => setSelectedAction(null)}
      />
    );
  if (selectedAction === "5 - Item List")
    return (
      <ItemList
        items={items}
        setItems={setItems}
        categories={categories}
        activeTab={activeTab}
        onTabChange={handleTabSwitch}
        onBack={() => setSelectedAction(null)}
      />
    );
  if (selectedAction === "6 - Receive Items")
    return (
      <ReceiveItems
        items={items}
        onBack={() => setSelectedAction(null)}
        onSaveReceive={handleSaveReceive}
      />
    );
  if (selectedAction === "7 - Re-stock Items") {
    return (
      <RestockItems
        items={items}
        onBack={() => setSelectedAction(null)}
        onQuickRestock={handleQuickRestock}
      />
    );
  }

  if (selectedAction === "8 - Receive History")
    return (
      <ReceiveHistory
        history={receiveHistory}
        activeTab={activeTab}
        onTabChange={handleTabSwitch}
        onBack={() => setSelectedAction(null)}
      />
    );
  if (selectedAction === "9 - Category List")
    return (
      <CategoryList
        categories={categories}
        setCategories={setCategories}
        items={items}
        activeTab={activeTab}
        onTabChange={handleTabSwitch}
        onBack={() => setSelectedAction(null)}
      />
    );
  if (selectedAction === "10 - Employee List")
    return (
      <EmployeeList
        employees={employees}
        setEmployees={setEmployees}
        onBack={() => setSelectedAction(null)}
      />
    );
  if (selectedAction === "12 - Customer List")
    return (
      <CustomerList
        customers={customers}
        setCustomers={setCustomers}
        activeTab={activeTab}
        onTabChange={handleTabSwitch}
        onBack={() => setSelectedAction(null)}
      />
    );

  if (activeTab === "Reports") {
    return (
      <ReportsScreen
        items={items}
        salesHistory={salesHistory}
        receiveHistory={receiveHistory}
        customers={customers}
        activeTab={activeTab}
        onTabSwitch={handleTabSwitch}
      />
    );
  }

  return (
    <HomeScreen
      currentUser={currentUser}
      onLogout={() => setCurrentUser(null)}
      items={items}
      salesCount={Math.max(0, salesHistory.length - seenCounts.sales)}
      heldCount={Math.max(0, heldReceipts.length - seenCounts.held)}
      receiveCount={Math.max(0, receiveHistory.length - seenCounts.receive)}
      clockedIn={clockedIn}
      setClockedIn={setClockedIn}
      activeTab={activeTab}
      onTabSwitch={handleTabSwitch}
      onSelectAction={handleSelectAction}
    />
  );
}

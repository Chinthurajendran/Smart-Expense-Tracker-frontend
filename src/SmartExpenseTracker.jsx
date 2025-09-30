import React, { useState, useEffect } from "react"
import axios from "axios"
import.meta.env
const baseURL = import.meta.env.VITE_API_LOCAL_URL

export default function SmartExpenseTracker() {
  const [users, setUsers] = useState([])
  const [expenses, setExpenses] = useState([])
  const [categories, setCategories] = useState([])
  const [currentUser, setCurrentUser] = useState("")
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")

  const [expenseForm, setExpenseForm] = useState({
    category: "",
    amount: "",
    description: "",
  })

  const [newUserForm, setNewUserForm] = useState({ name: "", email: "" })
  const [newCategoryForm, setNewCategoryForm] = useState({ name: "" })
  const [reportYear, setReportYear] = useState(new Date().getFullYear())
  const [reportMonth, setReportMonth] = useState(new Date().getMonth() + 1)
  const [monthlyReport, setMonthlyReport] = useState(null)

  useEffect(() => {
    const fetchCategoriesAndUsers = async () => {
      try {
        const categoryRes = await axios.get(`${baseURL}/api/categories`)
        const userRes = await axios.get(`${baseURL}/api/users`)

        setCategories(categoryRes.data.categories || [])
        setUsers(userRes.data.users || [])

        if (userRes.data.users?.length > 0) {
          setCurrentUser(userRes.data.users[0].id)
        }
      } catch (err) {
        console.error(err)
        setError("Failed to fetch data")
      }
    }

    fetchCategoriesAndUsers()
  }, [newCategoryForm, newUserForm])

  useEffect(() => {
    fetchUserExpense()
  }, [currentUser, newCategoryForm])

  const fetchUserExpense = async () => {
    try {
      const res = await axios.get(`${baseURL}/api/userexpnece/${currentUser}`)
      setExpenses(res.data.expenses || [])
      console.log(res.data.expenses)
    } catch (err) {
      console.error(err)
      setError("Failed to fetch expenses")
    }
  }

  useEffect(() => {
    if (monthlyReport && monthlyReport.user_id !== currentUser) {
      setMonthlyReport(null)
    }
  }, [currentUser, monthlyReport])

  const userExpenses = expenses.filter((ex) => ex.user_id === currentUser)
  const totalExpenses = userExpenses.reduce(
    (sum, ex) => sum + Number(ex.total_amount),
    0
  )

  const handleChange = (e) => {
    setExpenseForm({ ...expenseForm, [e.target.name]: e.target.value })
  }

  const addExpense = async (e) => {
    e.preventDefault()
    try {
      const res = await axios.post(`${baseURL}/api/addexpense`, {
        user_id: currentUser,
        category_name: expenseForm.category,
        description: expenseForm.description,
        total_amount: Number(expenseForm.amount),
      })
      alert(res.data.message)
      setExpenseForm({ category: "", description: "", amount: "" })
      fetchUserExpense()
    } catch (err) {
      console.error(err)
      setMessage(err.response?.data.detail || "Error creating expense")
    }
  }

  const createUser = async (e) => {
    e.preventDefault()
    try {
      const res = await axios.post(`${baseURL}/api/usercreate`, {
        username: newUserForm.name,
        email: newUserForm.email,
      })
      alert(res.data.message)
      setNewUserForm({ name: "", email: "" })
    } catch (err) {
      console.error(err)
      setMessage("Error creating user")
    }
  }

  const createCategory = async (e) => {
    e.preventDefault()
    try {
      const res = await axios.post(`${baseURL}/api/categorycreate`, {
        categoriesname: newCategoryForm.name,
      })
      alert(res.data.message)
      setNewCategoryForm({ name: "" })
    } catch (err) {
      console.error(err)
      setMessage("Error creating category")
    }
  }

  const fetchMonthlyReport = async () => {
    try {
      const res = await axios.get(
        `${baseURL}/api/monthlyreport/${currentUser}?year=${reportYear}&month=${reportMonth}`
      )
      setMonthlyReport(res.data)
      console.log(res.data.user_id)
    } catch (err) {
      console.error(err)
      setMessage("Error fetching monthly report")
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <header className="flex justify-between items-center border-b pb-4">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
            💰 Smart Expense Tracker
          </h1>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500">Current User:</span>
            <select
              className="border rounded px-3 py-1 bg-white text-gray-700"
              value={currentUser}
              onChange={(e) => setCurrentUser(e.target.value)}
            >
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>
          </div>
        </header>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white shadow rounded-lg p-6">
            <p className="text-sm text-gray-500">Current User</p>
            <p className="text-xl font-bold">
              {users.find((u) => u.id === currentUser)?.name || ""}
            </p>
          </div>
          <div className="bg-white shadow rounded-lg p-6">
            <p className="text-sm text-gray-500">Total Expenses</p>
            <p className="text-xl font-bold">${totalExpenses.toFixed(2)}</p>
          </div>
          <div className="bg-white shadow rounded-lg p-6">
            <p className="text-sm text-gray-500">Transactions</p>
            <p className="text-xl font-bold">{userExpenses.length}</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white shadow rounded-lg p-6 flex flex-col">
            <h2 className="text-lg font-semibold mb-4">⊕ Add Expense</h2>
            <label className="text-sm font-medium mb-1">Category</label>
            <select
              name="category"
              className="border rounded p-2 mb-3"
              value={expenseForm.category}
              onChange={handleChange}
            >
              <option value="">Select Category</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.name}>
                  {cat.name}name
                </option>
              ))}
            </select>
            <label className="text-sm font-medium mb-1">Amount ($)</label>
            <input
              name="amount"
              type="number"
              step="0.01"
              placeholder="0.00"
              className="border rounded p-2 mb-3"
              value={expenseForm.amount}
              onChange={handleChange}
            />
            <label className="text-sm font-medium mb-1">Description</label>
            <textarea
              name="description"
              placeholder="Enter description"
              className="border rounded p-2 mb-4 resize-none"
              rows={3}
              value={expenseForm.description}
              onChange={handleChange}
            />
            <button
              className="bg-black hover:bg-gray-800 text-white p-2 rounded mt-auto"
              onClick={addExpense}
            >
              Add Expense
            </button>
          </div>
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-lg font-semibold mb-4">Recent Expenses</h2>
            <div className="space-y-4">
              {userExpenses.length === 0 ? (
                <p className="text-gray-500 text-sm">No expenses yet</p>
              ) : (
                userExpenses
                  .slice(-3)
                  .reverse()
                  .map((ex) => (
                    <div
                      key={ex.expenses_id}
                      className="border-b pb-3 last:border-none"
                    >
                      <div className="flex justify-between items-start mb-1">
                        <span className="font-semibold text-sm bg-gray-100 px-2 py-1 rounded">
                          {ex.category_name}
                        </span>
                        <span className="text-sm text-gray-500">
                          {ex.create_at}
                        </span>
                      </div>
                      <p className="text-gray-600 text-sm mb-1">
                        {ex.description}
                      </p>
                      <p className="font-bold text-lg">
                        ${Number(ex.total_amount).toFixed(2)}
                      </p>
                    </div>
                  ))
              )}
            </div>
          </div>
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-lg font-semibold mb-4">Monthly Report</h2>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="text-sm font-medium mb-1 block">Year</label>
                <input
                  type="number"
                  className="border rounded p-2 w-full"
                  value={reportYear}
                  onChange={(e) => setReportYear(Number(e.target.value))}
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Month</label>
                <select
                  className="border rounded p-2 w-full"
                  value={reportMonth}
                  onChange={(e) => setReportMonth(Number(e.target.value))}
                >
                  {[...Array(12).keys()].map((i) => (
                    <option key={i + 1} value={i + 1}>
                      {new Date(0, i).toLocaleString("default", {
                        month: "long",
                      })}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <button
              className="bg-black hover:bg-gray-800 text-white p-2 w-full rounded mb-4"
              onClick={fetchMonthlyReport}
            >
              Generate Report
            </button>

            {monthlyReport && (
              <div>
                <p className="font-bold text-lg mb-2">
                  Total Expenses: ${monthlyReport.total_expenses}
                </p>
                <div className="space-y-2">
                  {monthlyReport.expenses_by_category.map((cat, idx) => (
                    <div
                      key={idx}
                      className="flex justify-between bg-gray-100 p-2 rounded"
                    >
                      <span>{cat.category_name}</span>
                      <span>${cat.total_amount}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-semibold mb-6">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h3 className="font-semibold mb-3">Add New User</h3>
              <input
                type="text"
                placeholder="User name"
                className="border rounded p-2 w-full mb-3"
                value={newUserForm.name}
                onChange={(e) =>
                  setNewUserForm({ ...newUserForm, name: e.target.value })
                }
              />
              <input
                type="email"
                placeholder="Email"
                className="border rounded p-2 w-full mb-3"
                value={newUserForm.email}
                onChange={(e) =>
                  setNewUserForm({ ...newUserForm, email: e.target.value })
                }
              />
              <button
                className="border border-gray-300 hover:bg-gray-50 text-gray-700 p-2 w-full rounded"
                onClick={createUser}
              >
                Create User
              </button>
            </div>
            <div>
              <h3 className="font-semibold mb-3">Add New Category</h3>
              <input
                type="text"
                placeholder="Category name"
                className="border rounded p-2 w-full mb-3"
                value={newCategoryForm.name}
                onChange={(e) =>
                  setNewCategoryForm({
                    ...newCategoryForm,
                    name: e.target.value,
                  })
                }
              />
              <button
                className="border border-gray-300 hover:bg-gray-50 text-gray-700 p-2 w-full rounded"
                onClick={createCategory}
              >
                Create Category
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

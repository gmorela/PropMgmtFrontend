import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowLeft, 
  TrendingUp, 
  TrendingDown, 
  Plus, 
  Trash2, 
  Pencil,
  Loader2, 
  Calendar, 
  Tag, 
  User, 
  FileText,
  X,
  CheckCircle2,
  AlertCircle,
  Building2
} from 'lucide-react';
import { propertyService, incomeService, expenseService } from '../api';
import { Property, Income, Expense } from '../types';
import { cn, formatCurrency, formatDate } from '../lib/utils';

export function PropertyDetailPage() {
  const { id } = useParams<{ id: string }>();
  const propertyId = Number(id);

  const [property, setProperty] = useState<Property | null>(null);
  const [income, setIncome] = useState<Income[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [showIncomeModal, setShowIncomeModal] = useState(false);
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [editingIncome, setEditingIncome] = useState<Income | null>(null);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [formLoading, setFormLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  useEffect(() => {
    if (!propertyId) return;

    const fetchData = async () => {
      try {
        const [p, i, e] = await Promise.all([
          propertyService.getById(propertyId),
          incomeService.getByProperty(propertyId),
          expenseService.getByProperty(propertyId)
        ]);
        setProperty(p);
        setIncome(i || []);
        setExpenses(e || []);
      } catch (err) {
        setError('Failed to load property details.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [propertyId]);

  const handleSaveIncome = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormLoading(true);
    setFeedback(null);
    const formData = new FormData(e.currentTarget);
    const data = {
      amount: Number(formData.get('amount')),
      date: formData.get('date') as string,
      description: formData.get('description') as string,
    };

    try {
      if (editingIncome) {
        await incomeService.update(editingIncome.income_id, data);
        setFeedback({ type: 'success', message: 'Income record updated successfully!' });
      } else {
        await incomeService.create(propertyId, data);
        setFeedback({ type: 'success', message: 'Income record added successfully!' });
      }
      const updatedIncome = await incomeService.getByProperty(propertyId);
      setIncome(updatedIncome);
      setTimeout(() => {
        setShowIncomeModal(false);
        setEditingIncome(null);
      }, 1500);
    } catch (err) {
      setFeedback({ type: 'error', message: `Failed to ${editingIncome ? 'update' : 'add'} income record.` });
    } finally {
      setFormLoading(false);
    }
  };

  const handleSaveExpense = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormLoading(true);
    setFeedback(null);
    const formData = new FormData(e.currentTarget);
    const data = {
      amount: Number(formData.get('amount')),
      date: formData.get('date') as string,
      category: formData.get('category') as string,
      vendor: formData.get('vendor') as string,
      description: formData.get('description') as string,
    };

    try {
      if (editingExpense) {
        await expenseService.update(editingExpense.expense_id, data);
        setFeedback({ type: 'success', message: 'Expense record updated successfully!' });
      } else {
        await expenseService.create(propertyId, data);
        setFeedback({ type: 'success', message: 'Expense record added successfully!' });
      }
      const updatedExpenses = await expenseService.getByProperty(propertyId);
      setExpenses(updatedExpenses);
      setFeedback({ type: 'success', message: `Expense record ${editingExpense ? 'updated' : 'added'} successfully!` });
      setTimeout(() => {
        setShowExpenseModal(false);
        setEditingExpense(null);
      }, 1500);
    } catch (err) {
      setFeedback({ type: 'error', message: `Failed to ${editingExpense ? 'update' : 'add'} expense record.` });
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteIncome = async (incomeId: string) => {
    setFormLoading(true);
    setFeedback(null);
    try {
      await incomeService.delete(incomeId);
      setIncome(income.filter(i => i.income_id !== incomeId));
      setFeedback({ type: 'success', message: 'Income record deleted successfully!' });
      setTimeout(() => {
        setShowIncomeModal(false);
        setEditingIncome(null);
      }, 1500);
    } catch (err) {
      setFeedback({ type: 'error', message: 'Failed to delete income record.' });
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteExpense = async (expenseId: string) => {
    setFormLoading(true);
    setFeedback(null);
    try {
      await expenseService.delete(expenseId);
      setExpenses(expenses.filter(e => e.expense_id !== expenseId));
      setFeedback({ type: 'success', message: 'Expense record deleted successfully!' });
      setTimeout(() => {
        setShowExpenseModal(false);
        setEditingExpense(null);
      }, 1500);
    } catch (err) {
      setFeedback({ type: 'error', message: 'Failed to delete expense record.' });
    } finally {
      setFormLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
        {error || 'Property not found.'}
      </div>
    );
  }

  const totalIncome = income.reduce((sum, i) => sum + i.amount, 0);
  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const netIncome = totalIncome - totalExpenses;

  return (
    <div className="space-y-8">
      <Link to="/" className="inline-flex items-center gap-2 text-gray-500 hover:text-indigo-600 transition-colors">
        <ArrowLeft className="w-4 h-4" />
        Back to Properties
      </Link>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{property.name}</h1>
          <p className="text-gray-500">{property.address}, {property.city}, {property.state} {property.postal_code}</p>
          <div className="mt-2 flex items-center gap-4 text-sm">
            <span className="px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded-md font-medium">{property.property_type}</span>
            <span className="text-gray-400">|</span>
            <span className="text-gray-600 flex items-center gap-1"><User className="w-4 h-4" /> {property.tenant_name}</span>
            <span className="text-gray-400">|</span>
            <span className="text-gray-600">Rent: {formatCurrency(property.monthly_rent)}/mo</span>
          </div>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => { setFeedback(null); setEditingIncome(null); setShowIncomeModal(true); }}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" /> Add Income
          </button>
          <button 
            onClick={() => { setFeedback(null); setEditingExpense(null); setShowExpenseModal(true); }}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" /> Add Expense
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-green-50 rounded-lg">
              <TrendingUp className="w-5 h-5 text-green-600" />
            </div>
            <span className="text-sm font-medium text-gray-500">Total Income</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{formatCurrency(totalIncome)}</p>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-red-50 rounded-lg">
              <TrendingDown className="w-5 h-5 text-red-600" />
            </div>
            <span className="text-sm font-medium text-gray-500">Total Expenses</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{formatCurrency(totalExpenses)}</p>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className={cn("p-2 rounded-lg", netIncome >= 0 ? "bg-indigo-50" : "bg-red-50")}>
              <Building2 className={cn("w-5 h-5", netIncome >= 0 ? "text-indigo-600" : "text-red-600")} />
            </div>
            <span className="text-sm font-medium text-gray-500">Net Income</span>
          </div>
          <p className={cn("text-2xl font-bold", netIncome >= 0 ? "text-indigo-600" : "text-red-600")}>
            {formatCurrency(netIncome)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Income Table */}
        <section className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
          <div className="p-6 border-b border-gray-100 flex justify-between items-center">
            <h2 className="text-lg font-bold text-gray-900">Income History</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
                  <th className="px-6 py-3 font-semibold">Date</th>
                  <th className="px-6 py-3 font-semibold">Description</th>
                  <th className="px-6 py-3 font-semibold text-right">Amount</th>
                  <th className="px-6 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {income.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-10 text-center text-gray-500 italic">
                      No income records found.
                    </td>
                  </tr>
                ) : (
                  income.map((item) => (
                    <tr key={item.income_id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 text-sm text-gray-600">{formatDate(item.date)}</td>
                      <td className="px-6 py-4 text-sm text-gray-900 font-medium">{item.description}</td>
                      <td className="px-6 py-4 text-sm text-right text-green-600 font-bold">{formatCurrency(item.amount)}</td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          <button 
                            onClick={() => { setEditingIncome(item); setFeedback(null); setShowIncomeModal(true); }}
                            className="p-2 text-gray-400 hover:text-indigo-600 transition-colors"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Expenses Table */}
        <section className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
          <div className="p-6 border-b border-gray-100 flex justify-between items-center">
            <h2 className="text-lg font-bold text-gray-900">Expense History</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
                  <th className="px-6 py-3 font-semibold">Date</th>
                  <th className="px-6 py-3 font-semibold">Category</th>
                  <th className="px-6 py-3 font-semibold text-right">Amount</th>
                  <th className="px-6 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {expenses.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-10 text-center text-gray-500 italic">
                      No expense records found.
                    </td>
                  </tr>
                ) : (
                  expenses.map((item) => (
                    <tr key={item.expense_id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 text-sm text-gray-600">{formatDate(item.date)}</td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900 font-medium">{item.category}</div>
                        <div className="text-xs text-gray-500">{item.vendor}</div>
                      </td>
                      <td className="px-6 py-4 text-sm text-right text-red-600 font-bold">{formatCurrency(item.amount)}</td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          <button 
                            onClick={() => { setEditingExpense(item); setFeedback(null); setShowExpenseModal(true); }}
                            className="p-2 text-gray-400 hover:text-indigo-600 transition-colors"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Income Modal */}
      <AnimatePresence>
        {showIncomeModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowIncomeModal(false)}
              className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-indigo-600 text-white">
                <h3 className="text-xl font-bold">{editingIncome ? 'Edit Income' : 'Add Income'}</h3>
                <button onClick={() => { setShowIncomeModal(false); setEditingIncome(null); }} className="p-1 hover:bg-white/20 rounded-lg transition-colors">
                  <X className="w-6 h-6" />
                </button>
              </div>
              
              <form onSubmit={handleSaveIncome} className="p-6 space-y-4">
                {feedback && (
                  <div className={cn(
                    "p-3 rounded-lg flex items-center gap-2 text-sm font-medium",
                    feedback.type === 'success' ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"
                  )}>
                    {feedback.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                    {feedback.message}
                  </div>
                )}
                
                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-700">Amount</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">$</span>
                    <input 
                      required 
                      name="amount" 
                      type="number" 
                      step="0.01"
                      defaultValue={editingIncome?.amount}
                      className="w-full pl-8 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                      placeholder="0.00"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-700">Date</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input 
                      required 
                      name="date" 
                      type="date" 
                      defaultValue={editingIncome?.date}
                      className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-700">Description</label>
                  <div className="relative">
                    <FileText className="absolute left-3 top-3 text-gray-400 w-4 h-4" />
                    <textarea 
                      required 
                      name="description" 
                      rows={3}
                      defaultValue={editingIncome?.description}
                      className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                      placeholder="Rent for unit 101..."
                    />
                  </div>
                </div>

                <div className="flex gap-3">
                  <button 
                    disabled={formLoading}
                    type="submit" 
                    className="flex-1 py-3 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-indigo-200 flex items-center justify-center gap-2"
                  >
                    {formLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Save Record'}
                  </button>
                  {editingIncome && (
                    <button 
                      type="button"
                      disabled={formLoading}
                      onClick={() => handleDeleteIncome(editingIncome.income_id)}
                      className="px-4 py-3 bg-red-50 text-red-600 font-bold rounded-lg hover:bg-red-100 disabled:opacity-50 transition-all flex items-center justify-center"
                      title="Delete Record"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  )}
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Expense Modal */}
      <AnimatePresence>
        {showExpenseModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowExpenseModal(false)}
              className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-indigo-600 text-white">
                <h3 className="text-xl font-bold">{editingExpense ? 'Edit Expense' : 'Add Expense'}</h3>
                <button onClick={() => { setShowExpenseModal(false); setEditingExpense(null); }} className="p-1 hover:bg-white/20 rounded-lg transition-colors">
                  <X className="w-6 h-6" />
                </button>
              </div>
              
              <form onSubmit={handleSaveExpense} className="p-6 space-y-4">
                {feedback && (
                  <div className={cn(
                    "p-3 rounded-lg flex items-center gap-2 text-sm font-medium",
                    feedback.type === 'success' ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"
                  )}>
                    {feedback.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                    {feedback.message}
                  </div>
                )}
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-gray-700">Amount</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">$</span>
                      <input 
                        required 
                        name="amount" 
                        type="number" 
                        step="0.01"
                        defaultValue={editingExpense?.amount}
                        className="w-full pl-8 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                        placeholder="0.00"
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-gray-700">Date</label>
                    <input 
                      required 
                      name="date" 
                      type="date" 
                      defaultValue={editingExpense?.date}
                      className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-700">Category</label>
                  <div className="relative">
                    <Tag className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input 
                      required 
                      name="category" 
                      type="text" 
                      defaultValue={editingExpense?.category}
                      className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                      placeholder="Maintenance, Utilities, etc."
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-700">Vendor</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input 
                      required 
                      name="vendor" 
                      type="text" 
                      defaultValue={editingExpense?.vendor}
                      className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                      placeholder="ABC Plumbing..."
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-700">Description</label>
                  <textarea 
                    required 
                    name="description" 
                    rows={2}
                    defaultValue={editingExpense?.description}
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                    placeholder="Fixed leak in kitchen..."
                  />
                </div>

                <div className="flex gap-3">
                  <button 
                    disabled={formLoading}
                    type="submit" 
                    className="flex-1 py-3 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-indigo-200 flex items-center justify-center gap-2"
                  >
                    {formLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Save Record'}
                  </button>
                  {editingExpense && (
                    <button 
                      type="button"
                      disabled={formLoading}
                      onClick={() => handleDeleteExpense(editingExpense.expense_id)}
                      className="px-4 py-3 bg-red-50 text-red-600 font-bold rounded-lg hover:bg-red-100 disabled:opacity-50 transition-all flex items-center justify-center"
                      title="Delete Record"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  )}
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

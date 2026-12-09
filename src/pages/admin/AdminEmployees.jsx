import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { adminPortalAPI } from '../../services/api';
import { PRIMARY_SKILLS_LIST } from '../../constants/skills';
import {
  Users,
  UserPlus,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Eye,
  EyeOff,
  Edit,
  FolderPlus,
  AlertCircle,
  Code2,
  FolderGit2,
  FileCheck2,
  Lock,
  ArrowRight,
  Briefcase,
  Trash2,
  Send,
  RefreshCw,
  Copy,
  Check,
} from 'lucide-react';

const generateEmployeePassword = (length = 12) => {
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lower = 'abcdefghijkmnopqrstuvwxyz';
  const digits = '23456789';
  const symbols = '@#$%!';
  const all = upper + lower + digits + symbols;
  const pick = (charset) => {
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    return charset[arr[0] % charset.length];
  };
  const chars = [pick(upper), pick(lower), pick(digits), pick(symbols)];
  while (chars.length < length) chars.push(pick(all));
  for (let i = chars.length - 1; i > 0; i -= 1) {
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    const j = arr[0] % (i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join('');
};

export const AdminEmployees = () => {
  const [searchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') || 'directory';
  const [activeTab, setActiveTab] = useState(initialTab); // 'directory' | 'add' | 'projects'

  const [employees, setEmployees] = useState([]);
  const [managedProjects, setManagedProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [selectedSkill, setSelectedSkill] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');

  // Add Employee Form State
  const initialGeneratedPassword = React.useMemo(() => generateEmployeePassword(), []);
  const [formData, setFormData] = useState({
    employeeId: '',
    name: '',
    email: '',
    password: initialGeneratedPassword,
    confirmPassword: initialGeneratedPassword,
    department: 'Development',
    designation: '',
    primarySkill: 'Python',
    joiningDate: new Date().toISOString().split('T')[0],
    status: 'ACTIVE',
  });
  const [submittingAdd, setSubmittingAdd] = useState(false);
  const [addError, setAddError] = useState('');
  const [showAddPassword, setShowAddPassword] = useState(true);
  const [showAddConfirmPassword, setShowAddConfirmPassword] = useState(false);
  const [copiedAddPassword, setCopiedAddPassword] = useState(false);

  const handleAutoGeneratePassword = () => {
    const nextPwd = generateEmployeePassword();
    setFormData((prev) => ({ ...prev, password: nextPwd, confirmPassword: nextPwd }));
    setShowAddPassword(true);
    setCopiedAddPassword(false);
  };

  const handleCopyAddPassword = async () => {
    if (!formData.password) return;
    try {
      await navigator.clipboard.writeText(formData.password);
      setCopiedAddPassword(true);
      setTimeout(() => setCopiedAddPassword(false), 2000);
    } catch {}
  };

  // Edit Modal State
  const [editingEmp, setEditingEmp] = useState(null);
  const [editForm, setEditForm] = useState({
    employeeId: '',
    name: '',
    email: '',
    phone: '',
    department: '',
    designation: '',
    primarySkill: 'Python',
    joiningDate: '',
    status: 'ACTIVE',
    password: '',
  });
  const [editError, setEditError] = useState('');
  const [showEditPassword, setShowEditPassword] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);

  // Delete Modal State
  const [deleteModalEmp, setDeleteModalEmp] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Direct Message Modal State
  const [msgModalEmp, setMsgModalEmp] = useState(null);
  const [msgTitle, setMsgTitle] = useState('');
  const [msgBody, setMsgBody] = useState('');
  const [sendingMsg, setSendingMsg] = useState(false);

  const primarySkillsList = PRIMARY_SKILLS_LIST;

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      setError('');
      const params = {};
      if (search) params.search = search;
      if (selectedSkill) params.skill = selectedSkill;
      if (statusFilter) params.status = statusFilter;

      const res = await adminPortalAPI.getEmployees(params);
      if (res.success) {
        setEmployees(res.employees || []);
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch employees.');
    } finally {
      setLoading(false);
    }
  };

  const fetchManagedProjects = async () => {
    try {
      const res = await adminPortalAPI.getProjects();
      if (res.success) {
        setManagedProjects(res.projects || []);
      }
    } catch (e) { }
  };


  useEffect(() => {
    fetchEmployees();
    fetchManagedProjects();
  }, [selectedSkill, statusFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchEmployees();
  };

  const handleToggleStatus = async (id, currentStatus) => {
    try {
      const res = await adminPortalAPI.toggleEmployeeStatus(id);
      if (res.success) {
        setActionSuccess(`Employee status updated to ${res.status}.`);
        fetchEmployees();
      }
    } catch (err) {
      alert(err.message || 'Failed to toggle status.');
    }
  };

  const handleDeleteEmployee = async () => {
    if (!deleteModalEmp) return;
    try {
      setDeleting(true);
      const res = await adminPortalAPI.deleteEmployee(deleteModalEmp.id);
      if (res.success) {
        setActionSuccess(res.message || `Employee ${deleteModalEmp.name} deleted successfully.`);
        setDeleteModalEmp(null);
        fetchEmployees();
      }
    } catch (err) {
      alert(err.message || 'Failed to delete employee.');
    } finally {
      setDeleting(false);
    }
  };

  const openEditModal = (emp) => {
    setEditingEmp(emp);
    setEditError('');
    setShowEditPassword(false);
    setEditForm({
      employeeId: emp.employeeId || '',
      name: emp.name || '',
      email: emp.email || '',
      phone: emp.phone || '',
      department: emp.department || '',
      designation: emp.designation || '',
      primarySkill: emp.primarySkill || primarySkillsList[0],
      joiningDate: emp.joiningDate ? new Date(emp.joiningDate).toISOString().split('T')[0] : '',
      status: emp.status || 'ACTIVE',
      password: '',
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingEmp) return;
    setEditError('');

    const payload = {
      employeeId: editForm.employeeId.trim(),
      name: editForm.name.trim(),
      email: editForm.email.trim(),
      phone: editForm.phone.trim(),
      department: editForm.department.trim(),
      designation: editForm.designation.trim(),
      primarySkill: editForm.primarySkill,
      joiningDate: editForm.joiningDate || undefined,
      status: editForm.status,
    };

    if (editForm.password.trim()) {
      payload.password = editForm.password.trim();
    }

    try {
      setSavingEdit(true);
      const res = await adminPortalAPI.updateEmployee(editingEmp.id, payload);
      if (res.success) {
        setActionSuccess(`Employee ${payload.name} (${payload.employeeId}) updated successfully!`);
        setEditingEmp(null);
        fetchEmployees();
      }
    } catch (err) {
      setEditError(err.message || 'Failed to update employee.');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleAddEmployeeSubmit = async (e) => {
    e.preventDefault();
    setAddError('');

    if (formData.password !== formData.confirmPassword) {
      setAddError('Password and Confirm Password do not match.');
      return;
    }

    try {
      setSubmittingAdd(true);
      const res = await adminPortalAPI.createEmployee(formData);
      if (res.success) {
        setActionSuccess(
          `Employee ${formData.name} (${formData.employeeId}) created successfully! Temp Password: ${formData.password}`
        );
        const nextPwd = generateEmployeePassword();
        // Reset form
        setFormData({
          employeeId: '',
          name: '',
          email: '',
          password: nextPwd,
          confirmPassword: nextPwd,
          department: 'Development',
          designation: '',
          primarySkill: 'Python',
          joiningDate: new Date().toISOString().split('T')[0],
          status: 'ACTIVE',
        });
        setActiveTab('directory');
        fetchEmployees();
      }
    } catch (err) {
      setAddError(err.message || 'Failed to create employee.');
    } finally {
      setSubmittingAdd(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-2.5">
            <Users className="w-7 h-7 text-cyan-400" />
            <span>Employee Management Hub</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Complete technical staff details, skill assignments, new onboarding, and internal deliverables in one place.
          </p>
        </div>

        {/* Tab Switcher Pills */}
        <div className="flex items-center p-1 bg-[#0F172A] border border-[#334155] rounded-xl self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setActiveTab('directory')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${activeTab === 'directory'
              ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-neon-glow'
              : 'text-slate-400 hover:text-white'
              }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>All Employees ({employees.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('add')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${activeTab === 'add'
              ? 'bg-gradient-to-r from-[#A855F7] to-[#C084FC] text-white shadow-purple-glow'
              : 'text-slate-400 hover:text-white'
              }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>+ Add Employee</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('projects')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${activeTab === 'projects'
              ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-neon-glow'
              : 'text-slate-400 hover:text-white'
              }`}
          >
            <FolderGit2 className="w-3.5 h-3.5" />
            <span>Assigned Projects ({managedProjects.filter((p) => Boolean(p.assignedEmployee)).length})</span>
          </button>
        </div>
      </div>

      {actionSuccess && (
        <div className="p-3.5 bg-emerald-950/40 border border-emerald-800 rounded-2xl text-emerald-300 text-xs flex items-center justify-between animate-fadeIn">
          <span>{actionSuccess}</span>
          <button onClick={() => setActionSuccess('')} className="text-emerald-400 font-bold">&times;</button>
        </div>
      )}

      {error && (
        <div className="p-3.5 bg-rose-950/40 border border-rose-800 rounded-2xl text-rose-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* TAB 1: ALL EMPLOYEES DIRECTORY */}
      {activeTab === 'directory' && (
        <div className="space-y-4 animate-fadeIn">
          {/* Filter & Search Bar */}
          <div className="p-4 rounded-2xl bg-[#0F172A] border border-[#334155] flex flex-col md:flex-row gap-3 items-center justify-between">
            <form onSubmit={handleSearchSubmit} className="flex-1 w-full relative">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by Employee ID, Name, Department, or Email..."
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#0B0F1A] border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
              />
            </form>

            <div className="flex items-center gap-2 w-full md:w-auto">
              <select
                value={selectedSkill}
                onChange={(e) => setSelectedSkill(e.target.value)}
                className="p-2 rounded-xl bg-[#0B0F1A] border border-slate-700 text-xs text-slate-300 focus:outline-none focus:border-cyan-400"
              >
                <option value="">All Primary Skills</option>
                {primarySkillsList.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="p-2 rounded-xl bg-[#0B0F1A] border border-slate-700 text-xs text-slate-300 focus:outline-none focus:border-cyan-400"
              >
                <option value="">All Statuses</option>
                <option value="ACTIVE">ACTIVE</option>
                <option value="DISABLED">DISABLED</option>
              </select>
            </div>
          </div>

          {/* Employees Table */}
          <div className="rounded-3xl bg-[#0F172A] border border-[#334155] overflow-hidden shadow-harbor-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-[#131B2E] border-b border-slate-800 text-slate-400 font-mono text-[10px] uppercase">
                    <th className="py-3 px-4 font-bold">S.No</th>
                    <th className="py-3 px-4 font-bold">Employee ID</th>
                    <th className="py-3 px-4 font-bold">Name & Email</th>
                    <th className="py-3 px-4 font-bold">Primary Skill</th>
                    <th className="py-3 px-4 font-bold">Department</th>
                    <th className="py-3 px-4 font-bold">Designation</th>
                    <th className="py-3 px-4 font-bold text-center">Projects</th>
                    <th className="py-3 px-4 font-bold text-center">Avg Score</th>
                    <th className="py-3 px-4 font-bold">Status</th>
                    <th className="py-3 px-4 font-bold">Joined Date</th>
                    <th className="py-3 px-4 font-bold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {loading ? (
                    <tr>
                      <td colSpan={11} className="py-12 text-center text-slate-400">
                        <div className="inline-block animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-cyan-400"></div>
                      </td>
                    </tr>
                  ) : employees.length === 0 ? (
                    <tr>
                      <td colSpan={11} className="py-10 text-center text-slate-500">
                        No employees matching the criteria.
                      </td>
                    </tr>
                  ) : (
                    employees.map((emp, idx) => (
                      <tr key={emp.id} className="hover:bg-[#131B2E]/60 transition">
                        <td className="py-3.5 px-4 font-mono font-bold text-slate-400">{idx + 1}</td>
                        <td className="py-3.5 px-4 font-mono font-bold text-cyan-400">{emp.employeeId}</td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2">
                            <p className="font-bold text-white">{emp.name}</p>
                            {emp.isOnline && (
                              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[9px] font-mono font-bold">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                Online
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-400">{emp.email}</p>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="px-2.5 py-0.5 rounded-full font-mono text-[10px] font-bold bg-cyan-950/60 text-[#00FFC6] border border-cyan-500/30">
                            {emp.primarySkill}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-slate-300 font-semibold">{emp.department}</td>
                        <td className="py-3.5 px-4 text-slate-300">{emp.designation}</td>
                        <td className="py-3.5 px-4 text-center font-mono">
                          <span className="text-white font-bold">{emp.assignedProjects}</span>
                          <span className="text-slate-500 text-[10px] ml-1">({emp.completedProjects} done)</span>
                        </td>
                        <td className="py-3.5 px-4 text-center font-mono font-bold text-[#00FFC6]">
                          {emp.averageScore != null ? `${emp.averageScore}%` : '-'}
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`px-2 py-0.5 rounded-full font-mono text-[9px] font-bold uppercase ${emp.status === 'ACTIVE'
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                              : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                              }`}
                          >
                            {emp.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-slate-400 font-mono text-[11px]">
                          {new Date(emp.joiningDate).toLocaleDateString()}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {/* View Profile */}
                            <Link
                              to={`/admin/employees/${emp.id}`}
                              title="View Profile"
                              className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </Link>

                            {/* Edit */}
                            <button
                              onClick={() => openEditModal(emp)}
                              title="Edit Details"
                              className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700"
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </button>

                            {/* Send Message to Employee Notification */}
                            <button
                              type="button"
                              onClick={() => {
                                setMsgModalEmp(emp);
                                setMsgTitle('');
                                setMsgBody('');
                              }}
                              title="Send Message Notification"
                              className="p-1.5 rounded-lg bg-purple-950/60 text-purple-300 border border-purple-500/30 hover:bg-purple-900/60"
                            >
                              <Send className="w-3.5 h-3.5" />
                            </button>

                            {/* Assign Project */}
                            <Link
                              to={`/admin/managed-projects/create?employeeId=${emp.id}`}
                              title="Assign Project"
                              className="p-1.5 rounded-lg bg-cyan-950/60 text-[#00FFC6] border border-cyan-500/30 hover:bg-cyan-900/60"
                            >
                              <FolderPlus className="w-3.5 h-3.5" />
                            </Link>

                            {/* Enable/Disable */}
                            <button
                              onClick={() => handleToggleStatus(emp.id, emp.status)}
                              title={emp.status === 'ACTIVE' ? 'Disable Account' : 'Enable Account'}
                              className={`p-1.5 rounded-lg text-xs font-bold ${emp.status === 'ACTIVE'
                                ? 'text-amber-400 hover:bg-amber-950/40'
                                : 'text-emerald-400 hover:bg-emerald-950/40'
                                }`}
                            >
                              {emp.status === 'ACTIVE' ? (
                                <XCircle className="w-3.5 h-3.5" />
                              ) : (
                                <CheckCircle2 className="w-3.5 h-3.5" />
                              )}
                            </button>

                            {/* Delete Employee */}
                            <button
                              onClick={() => setDeleteModalEmp(emp)}
                              title="Delete Employee"
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: INLINE ADD EMPLOYEE FORM */}
      {activeTab === 'add' && (
        <div className="p-6 rounded-3xl bg-[#0F172A] border border-[#334155] max-w-3xl animate-fadeIn space-y-6">
          <div>
            <h2 className="text-lg font-black text-white flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-[#A855F7]" />
              <span>Register New Employee Account</span>
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Admin must assign the employee's Primary Skill. The employee will not be able to edit this skill.
            </p>
          </div>

          {addError && (
            <div className="p-3.5 bg-rose-950/40 border border-rose-800 rounded-xl text-xs text-rose-300 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{addError}</span>
            </div>
          )}

          <form onSubmit={handleAddEmployeeSubmit} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-slate-300 mb-1">Employee ID *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. EMP003"
                  value={formData.employeeId}
                  onChange={(e) => setFormData({ ...formData, employeeId: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-700 bg-[#0B0F1A] text-white focus:outline-none focus:border-[#A855F7]"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Rahul Sharma"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-700 bg-[#0B0F1A] text-white focus:outline-none focus:border-[#A855F7]"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-300 mb-1">Corporate Email Address *</label>
              <input
                type="email"
                required
                placeholder="developer@coderharbor.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-700 bg-[#0B0F1A] text-white focus:outline-none focus:border-[#A855F7]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-bold text-slate-300">Temporary Password (Auto-Generated) *</label>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleAutoGeneratePassword}
                      className="px-2 py-0.5 rounded-lg bg-[#A855F7]/20 hover:bg-[#A855F7]/30 text-[#D8B4FE] border border-[#A855F7]/40 text-[10px] font-bold flex items-center gap-1 transition"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>Auto-Generate</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleCopyAddPassword}
                      className="px-2 py-0.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-[10px] font-bold flex items-center gap-1 transition"
                    >
                      {copiedAddPassword ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedAddPassword ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                </div>
                <div className="relative">
                  <input
                    type={showAddPassword ? 'text' : 'password'}
                    required
                    placeholder="Auto-generated password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full p-2.5 pr-9 rounded-xl border border-slate-700 bg-[#0B0F1A] text-white font-mono focus:outline-none focus:border-[#A855F7]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowAddPassword((v) => !v)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                    title={showAddPassword ? 'Hide password' : 'Show password'}
                  >
                    {showAddPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">Confirm Password *</label>
                <div className="relative">
                  <input
                    type={showAddConfirmPassword ? 'text' : 'password'}
                    required
                    placeholder="••••••••"
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                    className="w-full p-2.5 pr-9 rounded-xl border border-slate-700 bg-[#0B0F1A] text-white font-mono focus:outline-none focus:border-[#A855F7]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowAddConfirmPassword((v) => !v)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                    title={showAddConfirmPassword ? 'Hide password' : 'Show password'}
                  >
                    {showAddConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-slate-300 mb-1">Department</label>
                <input
                  type="text"
                  placeholder="e.g. Development, AI Research"
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-700 bg-[#0B0F1A] text-white focus:outline-none focus:border-[#A855F7]"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">Designation</label>
                <input
                  type="text"
                  placeholder="e.g. Senior Python Engineer"
                  value={formData.designation}
                  onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-700 bg-[#0B0F1A] text-white focus:outline-none focus:border-[#A855F7]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block font-bold text-slate-300 mb-1">
                  Primary Skill (Admin Assigned) *
                </label>
                <select
                  value={formData.primarySkill}
                  onChange={(e) => setFormData({ ...formData, primarySkill: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-700 bg-[#0B0F1A] text-white focus:outline-none focus:border-[#A855F7]"
                >
                  {primarySkillsList.map((skill) => (
                    <option key={skill} value={skill}>{skill}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">Joining Date</label>
                <input
                  type="date"
                  value={formData.joiningDate}
                  onChange={(e) => setFormData({ ...formData, joiningDate: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-700 bg-[#0B0F1A] text-white focus:outline-none focus:border-[#A855F7]"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">Initial Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-700 bg-[#0B0F1A] text-white focus:outline-none focus:border-[#A855F7]"
                >
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="DISABLED">DISABLED</option>
                </select>
              </div>
            </div>

            <div className="p-3 bg-purple-950/20 border border-purple-800/30 rounded-xl text-[11px] text-purple-300 flex items-center gap-2">
              <Code2 className="w-4 h-4 shrink-0 text-[#C084FC]" />
              <span>
                Employee profile will be locked to Primary Skill: <strong>{formData.primarySkill}</strong>. When assigning projects, this skill is loaded automatically.
              </span>
            </div>

            <div className="pt-2 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setActiveTab('directory')}
                className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 font-bold hover:bg-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submittingAdd}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#A855F7] to-[#C084FC] text-white font-extrabold shadow-purple-glow hover:brightness-110 transition"
              >
                {submittingAdd ? 'Creating Account...' : 'Create Employee Account'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB 3: ASSIGNED PROJECTS & REVIEWS */}
      {activeTab === 'projects' && (
        <div className="space-y-4 animate-fadeIn">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-black text-white flex items-center gap-2">
                <FolderGit2 className="w-5 h-5 text-emerald-400" />
                <span>Internal Projects Assigned to Employees</span>
              </h2>
              <p className="text-xs text-slate-400">Review deliverables submitted by employees and run automated test suites.</p>
            </div>
            <Link
              to="/admin/managed-projects/create"
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#A855F7] to-[#C084FC] text-white font-bold text-xs hover:brightness-110 shadow-purple-glow flex items-center gap-1.5"
            >
              <span>+ Create Project Assignment</span>
            </Link>
          </div>

          <div className="rounded-3xl bg-[#0F172A] border border-[#334155] overflow-hidden shadow-harbor-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-[#131B2E] border-b border-slate-800 text-slate-400 font-mono text-[10px] uppercase">
                    <th className="py-3 px-4 font-bold">S.No</th>
                    <th className="py-3 px-4 font-bold">Project Name</th>
                    <th className="py-3 px-4 font-bold">Assigned Employee</th>
                    <th className="py-3 px-4 font-bold">Tech Stack</th>
                    <th className="py-3 px-4 font-bold">Status</th>
                    <th className="py-3 px-4 font-bold">Due Date</th>
                    <th className="py-3 px-4 font-bold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {managedProjects.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-slate-500">
                        No internal projects created yet.
                      </td>
                    </tr>
                  ) : (
                    managedProjects
                      .filter((proj) => Boolean(proj.assignedEmployee))
                      .map((proj, idx) => (
                      <tr key={proj.id} className="hover:bg-[#131B2E]/60 transition">
                        <td className="py-3.5 px-4 font-mono font-bold text-slate-400">{idx + 1}</td>
                        <td className="py-3.5 px-4 font-bold text-white">{proj.title}</td>
                        <td className="py-3.5 px-4">
                          {proj.assignedEmployee ? (
                            <span className="text-slate-200">
                              {proj.assignedEmployee.name}{' '}
                              <span className="text-slate-500 font-mono text-[10px]">({proj.assignedEmployee.employeeId})</span>
                            </span>
                          ) : (
                            <span className="text-slate-500 italic">Unassigned</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="px-2 py-0.5 rounded font-mono text-[10px] bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                            {proj.primarySkill || 'Multi-stack'}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`px-2 py-0.5 rounded-full font-mono text-[9px] font-bold uppercase ${proj.status === 'APPROVED'
                              ? 'bg-emerald-500/20 text-emerald-400'
                              : proj.status === 'REVISION_REQUIRED'
                                ? 'bg-rose-500/20 text-rose-400'
                                : 'bg-purple-500/20 text-purple-400'
                              }`}
                          >
                            {proj.status.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-slate-400 font-mono text-[11px]">
                          {proj.dueDate ? new Date(proj.dueDate).toLocaleDateString() : 'N/A'}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <Link
                            to={
                              proj.submissionId
                                ? `/admin/project-reviews/${proj.submissionId}`
                                : `/admin/managed-projects/inspect/${proj.assignmentId}`
                            }
                            className="px-3 py-1 rounded-lg bg-gradient-to-r from-[#A855F7] to-[#C084FC] text-white font-bold text-[11px] hover:brightness-110"
                          >
                            Inspect
                          </Link>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Full Edit Employee Modal */}
      {editingEmp && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#140F28] border border-[#322659] rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4 shadow-harbor-lg">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-black text-white">Edit Employee Information</h3>
                <p className="text-[11px] text-slate-400">
                  {editingEmp.name} ({editingEmp.employeeId})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingEmp(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#322659]/50 transition"
              >
                &times;
              </button>
            </div>

            {editError && (
              <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-800 text-xs text-rose-300 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                <span>{editError}</span>
              </div>
            )}

            <form onSubmit={handleSaveEdit} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-bold text-slate-300 mb-1">Employee ID *</label>
                  <input
                    type="text"
                    required
                    value={editForm.employeeId}
                    onChange={(e) => setEditForm({ ...editForm, employeeId: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-700 bg-[#0B0F1A] text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-300 mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={editForm.name}
                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-700 bg-[#0B0F1A] text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-bold text-slate-300 mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={editForm.email}
                    onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-700 bg-[#0B0F1A] text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-300 mb-1">Phone Number</label>
                  <input
                    type="text"
                    placeholder="e.g. +91 9876543210"
                    value={editForm.phone}
                    onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-700 bg-[#0B0F1A] text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-bold text-slate-300 mb-1">Department *</label>
                  <input
                    type="text"
                    required
                    value={editForm.department}
                    onChange={(e) => setEditForm({ ...editForm, department: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-700 bg-[#0B0F1A] text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-300 mb-1">Designation *</label>
                  <input
                    type="text"
                    required
                    value={editForm.designation}
                    onChange={(e) => setEditForm({ ...editForm, designation: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-700 bg-[#0B0F1A] text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block font-bold text-slate-300 mb-1">
                    Primary Skill *
                  </label>
                  <select
                    value={editForm.primarySkill}
                    onChange={(e) => setEditForm({ ...editForm, primarySkill: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-700 bg-[#0B0F1A] text-white focus:outline-none focus:border-cyan-400"
                  >
                    {primarySkillsList.map((skill) => (
                      <option key={skill} value={skill}>{skill}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-300 mb-1">Joining Date</label>
                  <input
                    type="date"
                    value={editForm.joiningDate}
                    onChange={(e) => setEditForm({ ...editForm, joiningDate: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-700 bg-[#0B0F1A] text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-300 mb-1">Account Status</label>
                  <select
                    value={editForm.status}
                    onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-700 bg-[#0B0F1A] text-white focus:outline-none focus:border-cyan-400"
                  >
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="DISABLED">DISABLED</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">
                  New Password (Optional — leave blank to keep unchanged)
                </label>
                <div className="relative">
                  <input
                    type={showEditPassword ? 'text' : 'password'}
                    placeholder="Enter new password (min 6 chars) to reset"
                    value={editForm.password}
                    onChange={(e) => setEditForm({ ...editForm, password: e.target.value })}
                    className="w-full p-2.5 pr-10 rounded-xl border border-slate-700 bg-[#0B0F1A] text-white focus:outline-none focus:border-cyan-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowEditPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                  >
                    {showEditPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-[10px] text-slate-500 mt-1 italic">
                  Note: Employee cannot change their primary skill; only Admin can assign it.
                </p>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingEmp(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-bold hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold hover:brightness-110 shadow-neon-glow disabled:opacity-50"
                >
                  {savingEdit ? 'Saving Changes...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Direct Message Employee Modal */}
      {msgModalEmp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                setSendingMsg(true);
                const res = await adminPortalAPI.sendMessageToEmployees({
                  recipientMode: 'SELECTED',
                  employeeProfileIds: [msgModalEmp.id],
                  title: msgTitle.trim(),
                  message: msgBody.trim(),
                  priorityType: 'ADMIN_MESSAGE',
                  link: '/employee/notifications',
                });
                if (res.success) {
                  setActionSuccess(`Notification sent to ${msgModalEmp.name} (${msgModalEmp.employeeId}).`);
                  setMsgModalEmp(null);
                }
              } catch (err) {
                setError(err.message || 'Failed to send notification.');
              } finally {
                setSendingMsg(false);
              }
            }}
            className="bg-[#0F172A] border border-purple-500/40 rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4 text-xs"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 rounded-xl bg-purple-500/15 border border-purple-500/30 text-purple-300">
                  <Send className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-white">Send Notification Message</h3>
                  <p className="text-[11px] text-slate-400">
                    To: <span className="text-cyan-300 font-bold">{msgModalEmp.name}</span> ({msgModalEmp.employeeId})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMsgModalEmp(null)}
                className="text-slate-400 hover:text-white text-lg"
              >
                &times;
              </button>
            </div>

            <div>
              <label className="block font-bold text-slate-300 mb-1">Title / Subject *</label>
              <input
                type="text"
                required
                value={msgTitle}
                onChange={(e) => setMsgTitle(e.target.value)}
                placeholder="e.g. Action Required on Task / Project"
                className="w-full p-2.5 rounded-xl bg-[#0B0F1A] border border-slate-700 text-white focus:outline-none focus:border-purple-400"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-300 mb-1">Message *</label>
              <textarea
                rows={4}
                required
                value={msgBody}
                onChange={(e) => setMsgBody(e.target.value)}
                placeholder="Write your message here — it will appear directly in the employee's Notifications..."
                className="w-full p-3 rounded-xl bg-[#0B0F1A] border border-slate-700 text-white focus:outline-none focus:border-purple-400"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                disabled={sendingMsg}
                onClick={() => setMsgModalEmp(null)}
                className="px-4 py-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={sendingMsg}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#0EA5E9] to-[#00FFC6] text-black font-black flex items-center gap-1.5 hover:brightness-110 disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{sendingMsg ? 'Sending...' : 'Send Notification'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Employee Confirmation Modal */}
      {deleteModalEmp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-[#0F172A] border border-rose-900/50 rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400">
                <Trash2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-black text-white">Delete Employee Account</h3>
                <p className="text-xs text-slate-400">This action is permanent and irreversible</p>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Are you sure you want to permanently delete{' '}
              <strong className="text-white font-mono">{deleteModalEmp.name}</strong> ({deleteModalEmp.employeeId})?
              This will remove their profile, assigned skill tracks, tasks progress, and revoke portal login access.
            </p>

            <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 text-[11px] text-slate-400 space-y-1 font-mono">
              <p><span className="text-slate-500">Department:</span> {deleteModalEmp.department}</p>
              <p><span className="text-slate-500">Primary Skill:</span> <span className="text-[#00FFC6] font-bold">{deleteModalEmp.primarySkill}</span></p>
              <p><span className="text-slate-500">Designation:</span> {deleteModalEmp.designation}</p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteModalEmp(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-400 hover:text-white hover:bg-slate-800 transition"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleDeleteEmployee}
                className="px-4 py-2 rounded-xl text-xs font-black bg-rose-600 hover:bg-rose-500 text-white transition flex items-center gap-2 shadow-lg shadow-rose-900/30"
              >
                {deleting ? 'Deleting...' : 'Yes, Delete Employee'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

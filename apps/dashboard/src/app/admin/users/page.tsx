'use client';

import React, { useEffect, useState } from 'react';
import { api } from '../../../lib/api';
import { User, UserRole } from '@paki/shared-types';
import { Users, Mail, UserPlus, Shield, Phone, Search, Ban, CheckCircle } from 'lucide-react';

export default function UserDirectoryPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // New user input state
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<UserRole>(UserRole.OPERATOR);

  useEffect(() => {
    // Fetch seed staff/users from mock api
    api.staff.list().then((res) => {
      // Add a couple drivers to represent driver-facing platform accounts too
      const drivers: User[] = [
        {
          id: 'driver-1',
          email: 'juma.hamisi@gmail.com',
          phone: '+255 655 123 456',
          firstName: 'Juma',
          lastName: 'Hamisi',
          role: UserRole.DRIVER,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: 'driver-2',
          email: 'mary.massawe@yahoo.com',
          phone: '+255 784 987 654',
          firstName: 'Mary',
          lastName: 'Massawe',
          role: UserRole.DRIVER,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];
      setUsers([...res, ...drivers]);
      setLoading(false);
    });
  }, []);

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName || !lastName || !email || !phone) return;

    const newUser: User = {
      id: `user-${Date.now()}`,
      email,
      phone,
      firstName,
      lastName,
      role,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    setUsers((prev) => [...prev, newUser]);
    setFirstName('');
    setLastName('');
    setEmail('');
    setPhone('');
  };

  const toggleUserStatus = (id: string) => {
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, isActive: !u.isActive } : u)));
  };

  const updateUserRole = (id: string, newRole: UserRole) => {
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, role: newRole } : u)));
  };

  const getRoleBadge = (r: UserRole) => {
    switch (r) {
      case UserRole.SUPER_ADMIN:
        return 'bg-red-500/10 text-red-500 border border-red-500/20';
      case UserRole.OPERATOR:
        return 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20';
      case UserRole.ATTENDANT:
        return 'bg-amber-500/10 text-amber-500 border border-amber-500/20';
      case UserRole.DRIVER:
        return 'bg-indigo-500/10 text-indigo-500 border border-indigo-500/20';
      default:
        return 'bg-slate-700 text-slate-350';
    }
  };

  const filteredUsers = users.filter((u) => {
    const term = searchQuery.toLowerCase();
    return (
      u.firstName.toLowerCase().includes(term) ||
      u.lastName.toLowerCase().includes(term) ||
      u.email.toLowerCase().includes(term) ||
      u.phone.includes(term)
    );
  });

  if (loading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8 animate-fade-in">
        <div className="lg:col-span-2 space-y-6">
          <div className="space-y-2 w-1/3">
            <div className="h-6 skeleton w-full" />
            <div className="h-3.5 skeleton w-2/3" />
          </div>
          <div className="card p-0 overflow-hidden border border-surface-600 bg-surface-800">
            <div className="h-10 w-full bg-surface-700/50 skeleton rounded-b-none" />
            <div className="p-4 space-y-4">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="flex justify-between items-center gap-4 py-2 border-b border-surface-600 last:border-0 last:pb-0"
                >
                  <div className="flex items-center gap-3 w-1/3">
                    <div className="w-8 h-8 rounded-full skeleton shrink-0" />
                    <div className="h-4 skeleton w-full" />
                  </div>
                  <div className="h-4 skeleton w-1/4" />
                  <div className="h-5 skeleton w-20" />
                  <div className="h-5 skeleton w-12" />
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="col-span-1 space-y-6 lg:pt-14">
          <div className="card h-96 p-5 space-y-4 border border-surface-600 bg-surface-800">
            <div className="h-5 skeleton w-1/3" />
            <div className="space-y-3 pt-2">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="space-y-1.5">
                  <div className="h-3 skeleton w-1/4" />
                  <div className="h-9 skeleton w-full" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8 animate-fade-in relative">
      {/* Background ambient glows */}
      <div className="absolute top-0 left-0 w-80 h-80 bg-indigo-500/5 rounded-full blur-[80px] pointer-events-none animate-pulse-slow" />
      {/* Users Accounts Table */}
      <div className="lg:col-span-2 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-100">User Directory</h1>
            <p className="text-xs text-slate-500 mt-1">
              Onboard administrators, attendants, and check/modify driver application permissions
              globally.
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-2.5 w-5 h-5 text-slate-550" />
            <input
              type="text"
              placeholder="Search user profile..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-[4px] bg-surface-800 border border-surface-600 text-xs text-slate-200 placeholder-slate-550 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
        </div>

        <div className="card p-0 overflow-x-auto border border-surface-600">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-surface-700/50 border-b border-surface-600 text-slate-400 font-semibold uppercase tracking-wider">
                <th className="p-4">User Member</th>
                <th className="p-4">Contact</th>
                <th className="p-4">Account Role</th>
                <th className="p-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-600 text-slate-355">
              {filteredUsers.map((member) => (
                <tr key={member.id} className="hover:bg-surface-700/30 transition-colors">
                  <td className="p-4 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-surface-600 flex items-center justify-center font-bold text-slate-300 uppercase text-xs">
                      {member.firstName[0]}
                      {member.lastName[0]}
                    </div>
                    <div>
                      <p className="font-bold text-slate-200">
                        {member.firstName} {member.lastName}
                      </p>
                      <p className="text-[10px] text-slate-550 font-mono">ID: {member.id}</p>
                    </div>
                  </td>
                  <td className="p-4 space-y-1.5">
                    <p className="flex items-center gap-1.5 font-medium text-slate-350">
                      <Mail className="w-5.5 h-5.5 text-slate-400" />
                      <span>{member.email}</span>
                    </p>
                    <p className="flex items-center gap-1.5 text-[10px] text-slate-500 font-mono">
                      <Phone className="w-5 h-5 text-slate-550" />
                      <span>{member.phone}</span>
                    </p>
                  </td>
                  <td className="p-4">
                    <select
                      value={member.role}
                      onChange={(e) => updateUserRole(member.id, e.target.value as UserRole)}
                      className={`px-2 py-0.5 rounded-[4px] text-[10px] font-bold uppercase tracking-wider bg-transparent border-0 focus:ring-1 focus:ring-indigo-500 ${getRoleBadge(member.role)}`}
                    >
                      <option value={UserRole.DRIVER}>DRIVER</option>
                      <option value={UserRole.ATTENDANT}>ATTENDANT</option>
                      <option value={UserRole.OPERATOR}>OPERATOR</option>
                      <option value={UserRole.SUPER_ADMIN}>SUPER ADMIN</option>
                    </select>
                  </td>
                  <td className="p-4">
                    <button
                      onClick={() => toggleUserStatus(member.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] border text-[10px] font-bold uppercase tracking-wider transition-all duration-150 active:scale-95 ${
                        member.isActive
                          ? 'bg-red-500/10 border-red-500/20 text-red-500 hover:bg-red-500/20'
                          : 'bg-indigo-500/10 border-indigo-500/20 text-indigo-500 hover:bg-indigo-500/20'
                      }`}
                    >
                      {member.isActive ? (
                        <>
                          <Ban className="w-4 h-4" />
                          <span>Block Account</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle className="w-4 h-4" />
                          <span>Activate</span>
                        </>
                      )}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add User form */}
      <div className="lg:col-span-1 space-y-6">
        <div>
          <h2 className="text-lg font-bold text-slate-200">Onboard Admin / Staff</h2>
          <p className="text-xs text-slate-500 mt-1">Manually provision internal credentials.</p>
        </div>

        <div className="card border border-surface-600">
          <form onSubmit={handleAddUser} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                  First Name
                </label>
                <input
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="e.g. Amani"
                  className="input"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                  Last Name
                </label>
                <input
                  type="text"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="e.g. Musa"
                  className="input"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="amani.musa@paki.co.tz"
                className="input"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                Phone Number
              </label>
              <input
                type="text"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+255 712 345 678"
                className="input"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                Platform Role
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                className="input bg-surface-800 text-slate-350"
              >
                <option value={UserRole.OPERATOR}>OPERATOR</option>
                <option value={UserRole.ATTENDANT}>ATTENDANT</option>
                <option value={UserRole.SUPER_ADMIN}>SUPER ADMIN</option>
              </select>
            </div>

            <button type="submit" className="w-full btn-admin justify-center text-xs py-2.5 mt-2">
              <UserPlus className="w-5.5 h-5.5" />
              <span>Create Internal Account</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

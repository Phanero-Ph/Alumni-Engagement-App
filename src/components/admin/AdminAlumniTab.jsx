import React, { useState, useMemo, useEffect } from 'react';
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Download, Upload, ExternalLink, Edit, KeyRound, Search, Users2 } from "lucide-react";
import UserEditDialog from '@/components/admin/UserEditDialog';
import ResetPasswordDialog from '@/components/admin/ResetPasswordDialog';
import { fetchData, STORAGE_KEYS } from '@/lib/storage';
import { chapters as defaultChapters } from '@/lib/sampleData';

const AdminAlumniTab = ({ alumni, onExportAlumni, onShowImportDialog, onUserUpdate }) => {
  const [showUserEditDialog, setShowUserEditDialog] = useState(false);
  const [selectedUserForEdit, setSelectedUserForEdit] = useState(null);
  const [showResetPasswordDialog, setShowResetPasswordDialog] = useState(false);
  const [selectedUserForPasswordReset, setSelectedUserForPasswordReset] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [chapters, setChapters] = useState(defaultChapters);
  const [showCreateUserDialog, setShowCreateUserDialog] = useState(false);

  useEffect(() => {
    const loadChapters = async () => {
      const storedChapters = await fetchData(STORAGE_KEYS.CHAPTERS);
      if (storedChapters && storedChapters.length > 0) {
        setChapters(storedChapters);
      }
    };
    loadChapters();
  }, []);

  const getChapterName = (chapterId) => {
    const chapter = chapters.find(c => c.id === chapterId);
    return chapter ? chapter.name : "N/A";
  };

  const handleEditUser = (user) => {
    setSelectedUserForEdit(user);
    setShowUserEditDialog(true);
  };

  const handleUserDialogClose = () => {
    setShowUserEditDialog(false);
    setSelectedUserForEdit(null);
  };

  const handleShowResetPassword = (user) => {
    setSelectedUserForPasswordReset(user);
    setShowResetPasswordDialog(true);
  };

  const handleResetPasswordDialogClose = () => {
    setShowResetPasswordDialog(false);
    setSelectedUserForPasswordReset(null);
  };

  const filteredAlumni = useMemo(() => {
    if (!alumni) return [];
    if (!searchTerm) return alumni;
    return alumni.filter(person => {
      const name = person.name || `${person.firstName} ${person.surname}`;
      const chapterName = getChapterName(person.chapter);
      return name.toLowerCase().includes(searchTerm.toLowerCase()) ||
             person.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
             (person.faculty && person.faculty.toLowerCase().includes(searchTerm.toLowerCase())) ||
             (person.graduationYear && person.graduationYear.toString().includes(searchTerm)) ||
             (chapterName && chapterName.toLowerCase().includes(searchTerm.toLowerCase()));
    });
  }, [alumni, searchTerm, chapters]);


  return (
    <>
      <Card className="shadow-xl bg-white dark:bg-slate-800">
        <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 border-b dark:border-slate-700">
          <CardTitle className="text-2xl font-bold text-gray-800 dark:text-gray-100">Alumni Directory</CardTitle>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 w-full sm:w-auto">
            <div className="relative w-full sm:w-auto">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 dark:text-gray-500" />
              <Input
                type="search"
                placeholder="Search name, email, faculty, year, chapter..."
                className="pl-10 sm:w-[250px] md:w-[350px] bg-gray-50 dark:bg-slate-700 border-gray-300 dark:border-slate-600 focus:ring-primary focus:border-primary"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Button
              onClick={() => setShowCreateUserDialog(true)}
              className="bg-green-600 hover:bg-green-700 text-white w-full sm:w-auto"
            >
              + Create User
            </Button>
            <Button 
              onClick={onShowImportDialog} 
              variant="outline"
              className="bg-white dark:bg-slate-700 hover:bg-gray-100 dark:hover:bg-slate-600 border-gray-300 dark:border-slate-600 text-gray-700 dark:text-gray-200 w-full sm:w-auto"
            >
              <Upload className="h-4 w-4 mr-2" />
              Import
            </Button>
            <Button 
              onClick={onExportAlumni}
              className="bg-primary hover:bg-primary/90 text-primary-foreground w-full sm:w-auto"
            >
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-gray-50 dark:bg-slate-700">
                <TableRow>
                  <TableHead className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Name</TableHead>
                  <TableHead className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Email</TableHead>
                  <TableHead className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Graduation Year</TableHead>
                  <TableHead className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Chapter</TableHead>
                  <TableHead className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Role</TableHead>
                  <TableHead className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="bg-white dark:bg-slate-800 divide-y divide-gray-200 dark:divide-slate-700">
                {filteredAlumni.length > 0 ? filteredAlumni.map((person) => (
                  <TableRow key={person.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/50 transition-colors">
                    <TableCell className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100">{person.name || `${person.firstName} ${person.surname}`}</TableCell>
                    <TableCell className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{person.email}</TableCell>
                    <TableCell className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{person.graduationYear}</TableCell>
                    <TableCell className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{getChapterName(person.chapter)}</TableCell>
                    <TableCell className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{person.role === 'admin' ? 'Admin' : (person.userType === 'admin' ? 'Admin' : 'User')}</TableCell>
                    <TableCell className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-1">
                      <Button variant="ghost" size="icon" onClick={() => handleEditUser(person)} title="Edit User" className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300">
                        <Edit className="h-5 w-5" />
                      </Button>
                       <Button variant="ghost" size="icon" onClick={() => handleShowResetPassword(person)} title="Reset Password" className="text-orange-500 hover:text-orange-700 dark:text-orange-400 dark:hover:text-orange-300">
                        <KeyRound className="h-5 w-5" />
                      </Button>
                      <Link to={`/profile/${person.id}`} title="View Profile">
                        <Button variant="ghost" size="icon" className="text-green-500 hover:text-green-700 dark:text-green-400 dark:hover:text-green-300">
                          <ExternalLink className="h-5 w-5" />
                        </Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                )) : (
                  <TableRow>
                    <TableCell colSpan={6} className="px-6 py-10 text-center text-sm text-gray-500 dark:text-gray-400">
                      No alumni found matching your search criteria.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
      {selectedUserForEdit && (
        <UserEditDialog
          isOpen={showUserEditDialog}
          onClose={handleUserDialogClose}
          user={selectedUserForEdit}
          onUserUpdate={() => {
            if (onUserUpdate) onUserUpdate();
            handleUserDialogClose();
          }}
        />
      )}
      {selectedUserForPasswordReset && (
        <ResetPasswordDialog
          isOpen={showResetPasswordDialog}
          onClose={handleResetPasswordDialogClose}
          user={selectedUserForPasswordReset}
          onPasswordReset={() => {
            if (onUserUpdate) onUserUpdate(); 
            handleResetPasswordDialogClose();
          }}
        />
      )}
      {showCreateUserDialog && (
        <UserEditDialog
          isOpen={showCreateUserDialog}
          onClose={() => setShowCreateUserDialog(false)}
          user={null}
          onUserUpdate={() => {
            if (onUserUpdate) onUserUpdate();
            setShowCreateUserDialog(false);
          }}
        />
      )}
    </>
  );
};

export default AdminAlumniTab;
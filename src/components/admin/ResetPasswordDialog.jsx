import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { fetchData, saveData, STORAGE_KEYS } from "@/lib/storage";
import { useToast } from "@/components/ui/use-toast";
import { Loader2, Copy } from "lucide-react";

const TEMPORARY_PASSWORD = "AlumniReset123$";

const ResetPasswordDialog = ({ isOpen, onClose, user, onPasswordReset }) => {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [passwordCopied, setPasswordCopied] = useState(false);

  const handleResetPassword = async () => {
    if (!user || !user.id) {
      toast({ title: "Error", description: "No user selected for password reset.", variant: "destructive" });
      return;
    }
    setIsSubmitting(true);
    try {
      const alumni = await fetchData(STORAGE_KEYS.ALUMNI) || [];
      const userIndex = alumni.findIndex(alum => alum.id === user.id);

      if (userIndex === -1) {
        throw new Error("User not found.");
      }

      const updatedUser = { ...alumni[userIndex], password: TEMPORARY_PASSWORD };
      alumni[userIndex] = updatedUser;

      const success = await saveData(STORAGE_KEYS.ALUMNI, alumni);
      if (success) {
        toast({
          title: "Password Reset Successful",
          description: `Password for ${user.name || `${user.firstName} ${user.surname}`} has been reset. New temporary password: ${TEMPORARY_PASSWORD}`,
          duration: 7000, 
        });
        if (onPasswordReset) onPasswordReset();
        onClose();
      } else {
        throw new Error("Failed to save updated user data.");
      }
    } catch (error) {
      console.error("Error resetting password:", error);
      toast({
        title: "Error",
        description: `Failed to reset password. ${error.message || "Please try again."}`,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyPassword = () => {
    navigator.clipboard.writeText(TEMPORARY_PASSWORD).then(() => {
      setPasswordCopied(true);
      toast({ title: "Copied!", description: "Temporary password copied to clipboard."});
      setTimeout(() => setPasswordCopied(false), 2000);
    }).catch(err => {
      toast({ title: "Copy Failed", description: "Could not copy password.", variant: "destructive"});
    });
  };
  
  if (!isOpen || !user) return null;

  return (
    <Dialog open={isOpen} onOpenChange={() => !isSubmitting && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Reset Password for {user.name || `${user.firstName} ${user.surname}`}</DialogTitle>
          <DialogDescription>
            Are you sure you want to reset the password for this user? Their new temporary password will be:
          </DialogDescription>
        </DialogHeader>
        
        <div className="py-4 space-y-2">
            <Label htmlFor="tempPassword">Temporary Password</Label>
            <div className="flex items-center space-x-2">
              <Input id="tempPassword" value={TEMPORARY_PASSWORD} readOnly />
              <Button variant="outline" size="icon" onClick={handleCopyPassword} title="Copy password">
                <Copy className="h-4 w-4" />
              </Button>
            </div>
            {passwordCopied && <p className="text-sm text-green-600">Password copied to clipboard!</p>}
             <p className="text-xs text-muted-foreground">
              Please communicate this password to the user and advise them to change it after logging in.
            </p>
        </div>

        <DialogFooter className="flex flex-col sm:flex-row justify-end gap-2 pt-4">
          <DialogClose asChild>
            <Button type="button" variant="outline" disabled={isSubmitting}>Cancel</Button>
          </DialogClose>
          <Button onClick={handleResetPassword} disabled={isSubmitting} className="min-w-[150px]">
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isSubmitting ? "Resetting..." : "Confirm Reset"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ResetPasswordDialog;
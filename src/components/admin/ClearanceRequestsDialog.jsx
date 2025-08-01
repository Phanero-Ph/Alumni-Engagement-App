import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Check, X, Loader2, AlertCircle, UserX, ShieldAlert } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { fetchData, saveData, STORAGE_KEYS } from "@/lib/storage";
import { usePermissions, PERMISSIONS } from "@/lib/permissions";

const ClearanceRequestsDialog = ({ open, onOpenChange, onRequestsUpdated, isTabContent = false }) => {
  const [pendingRequests, setPendingRequests] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [processing, setProcessing] = React.useState(null); 
  const { toast } = useToast();
  const { hasPermission: checkUserPermission } = usePermissions(); 
  const canApproveClearance = React.useMemo(() => checkUserPermission(PERMISSIONS.APPROVE_CLEARANCE), [checkUserPermission]);

  const loadPendingRequests = React.useCallback(async () => {
    if (!canApproveClearance) {
      setPendingRequests([]);
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const alumni = await fetchData(STORAGE_KEYS.ALUMNI) || [];
      const pending = alumni.filter(a => a.status === "pending_approval" && a.isGraduating === true);
      setPendingRequests(pending);
    } catch (error) {
      console.error("Error loading pending requests:", error);
      toast({
        title: "Error",
        description: "Failed to load pending clearance requests.",
        variant: "destructive"
      });
      setPendingRequests([]);
    } finally {
      setLoading(false);
    }
  }, [toast, canApproveClearance]);

  React.useEffect(() => {
    if (open || isTabContent) {
      loadPendingRequests();
    }
  }, [open, isTabContent, loadPendingRequests]);

  const handleApproval = async (alumniId, approved) => {
    if (!canApproveClearance) {
      toast({ title: "Permission Denied", description: "You do not have permission to approve/reject clearance requests.", variant: "destructive" });
      return;
    }
    try {
      setProcessing(alumniId);
      const alumni = await fetchData(STORAGE_KEYS.ALUMNI) || [];
      const targetAlumnusIndex = alumni.findIndex(a => a.id === alumniId);

      if (targetAlumnusIndex === -1) {
        throw new Error("Alumni record not found.");
      }
      
      const targetAlumnus = alumni[targetAlumnusIndex];

      const updatedAlumni = [...alumni];
      updatedAlumni[targetAlumnusIndex] = {
        ...targetAlumnus,
        status: approved ? "approved" : "rejected",
        approvalDate: new Date().toISOString(),
        approvalNotes: approved ? "Clearance approved by admin." : "Clearance rejected by admin.",
        alumniStatus: approved ? "active" : "inactive" 
      };
      

      const success = await saveData(STORAGE_KEYS.ALUMNI, updatedAlumni);
      if (success) {
        setPendingRequests(prev => prev.filter(r => r.id !== alumniId));
        toast({
          title: approved ? "Clearance Approved" : "Clearance Rejected",
          description: `Successfully ${approved ? "approved" : "rejected"} the clearance request for ${targetAlumnus.name}.`
        });
        if (onRequestsUpdated) {
          onRequestsUpdated(); 
        }
      } else {
        throw new Error("Failed to save updated alumni data.");
      }
    } catch (error) {
      console.error("Error processing clearance:", error);
      toast({
        title: "Error",
        description: `Failed to process the clearance request. ${error.message}`,
        variant: "destructive"
      });
    } finally {
      setProcessing(null);
    }
  };

  const getPaymentStatus = (request) => {
    if (!request.paymentDate) {
      return (
        <div className="flex items-center text-yellow-600 dark:text-yellow-400">
          <AlertCircle className="h-4 w-4 mr-1" />
          Payment Pending
        </div>
      );
    }
    return (
      <div className="flex items-center text-green-600 dark:text-green-400">
        <Check className="h-4 w-4 mr-1" />
        Paid
      </div>
    );
  };

  const content = (
    <>
      {!isTabContent && (
      <DialogHeader>
        <DialogTitle className="text-2xl font-bold text-gray-800 dark:text-gray-100">Pending Clearance Requests</DialogTitle>
        <DialogDescription className="text-gray-600 dark:text-gray-400">
          Review and approve/reject clearance requests from graduating students. Payment must be confirmed before approval.
        </DialogDescription>
      </DialogHeader>
      )}

      {isTabContent && (
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Pending Clearance Requests</h2>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Review and approve/reject clearance requests from graduating students. Payment must be confirmed before approval.
          </p>
        </div>
      )}

      {!canApproveClearance && isTabContent && (
        <div className="mt-6 p-6 bg-yellow-50 dark:bg-yellow-900/30 border border-yellow-300 dark:border-yellow-700 rounded-lg text-center">
          <ShieldAlert className="h-12 w-12 text-yellow-500 dark:text-yellow-400 mx-auto mb-3" />
          <p className="text-lg font-semibold text-yellow-700 dark:text-yellow-200">Permission Denied</p>
          <p className="text-sm text-yellow-600 dark:text-yellow-300">You do not have the necessary permissions to manage clearance requests.</p>
        </div>
      )}

      {canApproveClearance && (
        <div className="mt-6 max-h-[60vh] overflow-y-auto pr-2">
          <Table>
            <TableHeader className="sticky top-0 bg-gray-50 dark:bg-slate-800 z-10">
              <TableRow>
                <TableHead className="font-semibold text-gray-700 dark:text-gray-300">Student Name</TableHead>
                <TableHead className="font-semibold text-gray-700 dark:text-gray-300">Matric No.</TableHead>
                <TableHead className="font-semibold text-gray-700 dark:text-gray-300">Faculty</TableHead>
                <TableHead className="font-semibold text-gray-700 dark:text-gray-300">Department</TableHead>
                <TableHead className="font-semibold text-gray-700 dark:text-gray-300">Grad. Year</TableHead>
                <TableHead className="font-semibold text-gray-700 dark:text-gray-300">Payment</TableHead>
                <TableHead className="font-semibold text-gray-700 dark:text-gray-300">Payment Date</TableHead>
                <TableHead className="font-semibold text-gray-700 dark:text-gray-300 text-center">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-12">
                    <div className="flex flex-col items-center justify-center text-gray-500 dark:text-gray-400">
                      <Loader2 className="h-8 w-8 animate-spin text-primary mb-3" />
                      <span>Loading pending requests...</span>
                    </div>
                  </TableCell>
                </TableRow>
              ) : pendingRequests.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-12">
                    <div className="flex flex-col items-center justify-center text-gray-500 dark:text-gray-400">
                       <UserX className="h-12 w-12 text-gray-400 dark:text-gray-500 mb-3" />
                      <p className="text-lg">No pending clearance requests found.</p>
                      <p className="text-sm">All graduating student requests have been processed.</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                pendingRequests.map((request) => (
                  <TableRow key={request.id} className="hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors">
                    <TableCell className="font-medium text-gray-800 dark:text-gray-200">{request.name}</TableCell>
                    <TableCell className="text-gray-600 dark:text-gray-300">{request.matricNumber}</TableCell>
                    <TableCell className="text-gray-600 dark:text-gray-300">{request.faculty}</TableCell>
                    <TableCell className="text-gray-600 dark:text-gray-300">{request.department}</TableCell>
                    <TableCell className="text-gray-600 dark:text-gray-300">{request.graduationYear}</TableCell>
                    <TableCell>{getPaymentStatus(request)}</TableCell>
                    <TableCell className="text-gray-600 dark:text-gray-300">
                      {request.paymentDate ? new Date(request.paymentDate).toLocaleDateString() : "-"}
                    </TableCell>
                    <TableCell>
                      <div className="flex space-x-2 justify-center">
                        <Button
                          size="sm"
                          className="bg-green-500 hover:bg-green-600 text-white dark:bg-green-600 dark:hover:bg-green-700"
                          onClick={() => handleApproval(request.id, true)}
                          disabled={processing === request.id || !request.paymentDate}
                          title={!request.paymentDate ? "Payment not yet confirmed. Approval disabled." : "Approve clearance"}
                        >
                          {processing === request.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                           <span className="ml-1 hidden sm:inline">Approve</span>
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          className="bg-red-500 hover:bg-red-600 text-white dark:bg-red-600 dark:hover:bg-red-700"
                          onClick={() => handleApproval(request.id, false)}
                          disabled={processing === request.id}
                          title="Reject clearance"
                        >
                          {processing === request.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <X className="h-4 w-4" />}
                          <span className="ml-1 hidden sm:inline">Reject</span>
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      )}
    </>
  );

  if (isTabContent) {
    return <div className="p-4 bg-white dark:bg-slate-900 rounded-lg shadow-md">{content}</div>;
  }

  return (
    <Dialog open={open && canApproveClearance} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm">
        {content}
      </DialogContent>
    </Dialog>
  );
};

export default ClearanceRequestsDialog;
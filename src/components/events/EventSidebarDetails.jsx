import React from 'react';
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { DollarSign, ExternalLink, Lock, Download, User, UserCheck, CreditCard } from "lucide-react";

const EventSidebarDetails = ({ event, attendees, isAdmin, handleExportRSVP, currentUser }) => {
  if (!event) return null;

  const isPaidEvent = parseFloat(event?.fee || 0) > 0;
  // attendees is an integer count, not an array
  const isAttending = false; // TODO: Implement when we have attendee details
  
  // attendees is an integer count, not an array
  const hasPaid = false; // TODO: Implement when we have attendee details

  return (
    <Card>
      <div className="p-6">
        <h2 className="text-xl font-semibold mb-4">Event Details</h2>
        
        {parseFloat(event.fee || 0) > 0 ? (
          <div className="mb-6 p-4 bg-gray-50 dark:bg-slate-800/50 rounded-lg">
            <h3 className="font-medium mb-2 text-gray-800 dark:text-gray-100">Registration Fee</h3>
            <div className="flex items-center text-2xl font-bold text-primary">
              <DollarSign className="h-6 w-6" />
              {parseFloat(event.fee || 0).toFixed(2)}
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
              Per person (including guests)
            </p>
            {event.paymentMethod === "stripe" && (
              <div className="mt-4 flex items-center text-sm text-gray-600 dark:text-gray-400">
                <Lock className="h-4 w-4 mr-2" />
                Secure payment via Stripe
              </div>
            )}
            
            {/* Payment Button for Paid Events */}
            {isPaidEvent && currentUser && !isAttending && (
              <>
                <Button
                  onClick={() => {
                    if (event.paymentUrl) {
                      const paymentUrl = new URL(event.paymentUrl);
                      paymentUrl.searchParams.set('event_id', event.id);
                      paymentUrl.searchParams.set('user_id', currentUser.id);
                      paymentUrl.searchParams.set('amount', event.fee);
                      paymentUrl.searchParams.set('return_url', window.location.href);
                      
                      window.open(paymentUrl.toString(), '_blank');
                    }
                  }}
                  className="w-full mt-4 bg-green-600 hover:bg-green-700 text-white"
                  disabled={!event.paymentUrl}
                >
                  <CreditCard className="mr-2 h-4 w-4" />
                  Pay ${parseFloat(event.fee).toFixed(2)} to RSVP
                </Button>
                
                {!event.paymentUrl && (
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 text-center">
                    Payment link not configured. Contact event organizer.
                  </p>
                )}
              </>
            )}
            
            {/* Payment Status for Paid Events */}
            {isPaidEvent && currentUser && (isAttending || hasPaid) && (
              <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/30 rounded-lg">
                <div className="flex items-center text-sm">
                  {hasPaid ? (
                    <>
                      <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                      <span className="text-green-700 dark:text-green-300">
                        {isAttending ? 'Payment Completed & RSVP\'d' : 'Payment Completed'}
                      </span>
                    </>
                  ) : (
                    <>
                      <div className="w-2 h-2 bg-yellow-500 rounded-full mr-2"></div>
                      <span className="text-yellow-700 dark:text-yellow-300">Payment Pending</span>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/30 rounded-lg">
            <div className="text-blue-700 dark:text-blue-300 font-medium">Free Event</div>
            <p className="text-sm text-blue-600 dark:text-blue-400 mt-1">
              No registration fee required
            </p>
          </div>
        )}

        {isAdmin && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-medium text-gray-800 dark:text-gray-100">Attendee List</h3>
              {attendees.length > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleExportRSVP}
                  className="flex items-center gap-2 dark:text-gray-300 dark:border-slate-600 dark:hover:bg-slate-700"
                >
                  <Download className="h-4 w-4" />
                  Export List
                </Button>
              )}
            </div>
            {attendees.length > 0 ? (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>First Name</TableHead>
                      <TableHead>Last Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {attendees.map((attendee) => {
                      const firstName = attendee.firstName || attendee.name?.split(' ')[0] || '';
                      const lastName = attendee.surname || (attendee.name?.split(' ').slice(1).join(' ')) || '';
                      
                      return (
                        <TableRow key={attendee.id}>
                          <TableCell className="text-gray-700 dark:text-gray-300">{firstName}</TableCell>
                          <TableCell className="text-gray-700 dark:text-gray-300">{lastName}</TableCell>
                          <TableCell className="text-gray-700 dark:text-gray-300">{attendee.email}</TableCell>
                          <TableCell>
                            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                              attendee.isGuest 
                                ? 'bg-purple-100 text-purple-700 dark:bg-purple-800 dark:text-purple-200' 
                                : 'bg-blue-100 text-blue-700 dark:bg-blue-800 dark:text-blue-200'
                            }`}>
                              {attendee.isGuest ? (
                                <>
                                  <User className="h-3 w-3 mr-1" />
                                  Guest
                                </>
                              ) : (
                                <>
                                  <UserCheck className="h-3 w-3 mr-1" />
                                  Member
                                </>
                              )}
                            </span>
                          </TableCell>
                          <TableCell>
                            {attendee.checkedIn ? (
                              <span className="text-green-600 dark:text-green-400">Checked In</span>
                            ) : (
                              <span className="text-gray-500 dark:text-gray-400">Not Checked In</span>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <p className="text-gray-500 dark:text-gray-400 text-sm">No attendees yet</p>
            )}
          </div>
        )}
      </div>
    </Card>
  );
};

export default EventSidebarDetails;
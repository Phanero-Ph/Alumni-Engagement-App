import * as XLSX from 'xlsx';

export const exportToExcel = (data, filename, sheetName = 'Sheet1') => {
  try {
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(data);
    XLSX.utils.book_append_sheet(wb, ws, sheetName);
    XLSX.writeFile(wb, `${filename}.xlsx`);
    return true;
  } catch (error) {
    console.error('Export failed:', error);
    return false;
  }
};

export const prepareAlumniForExport = (alumni) => {
  return alumni.map(alumnus => ({
    'First Name': alumnus.firstName || '',
    'Surname': alumnus.surname || '',
    'Other Names': alumnus.otherNames || '',
    'Email': alumnus.email || '',
    'Phone': alumnus.phone || '',
    'Matric Number': alumnus.matricNumber || '',
    'Gender': alumnus.gender || '',
    'Date of Birth': alumnus.dateOfBirth || '',
    'Faculty': alumnus.faculty || '',
    'Department': alumnus.department || '',
    'Graduation Year': alumnus.graduationYear || '',
    'Company': alumnus.company || '',
    'Position': alumnus.position || '',
    'Address': alumnus.address || '',
    'City': alumnus.city || '',
    'State': alumnus.state || '',
  }));
};

export const prepareEventsForExport = (events, getAttendeeDetails) => {
  return events.map(event => ({
    'Event Title': event.title,
    'Date': new Date(event.date).toLocaleDateString(),
    'Location': event.location,
    'Total RSVPs': event.attendees?.length || 0,
    'Attendees': event.attendees?.map(attendeeId => {
      const attendee = getAttendeeDetails(attendeeId);
      return `${attendee.firstName} ${attendee.surname} (${attendee.email})`;
    }).join(', ') || 'No attendees'
  }));
};
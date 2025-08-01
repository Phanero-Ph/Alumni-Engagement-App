import * as XLSX from 'xlsx';

export const exportToExcel = (data, filename, sheetName = 'Sheet1') => {
  try {
    console.log('🔍 [exportToExcel] Starting export with data:', data);
    console.log('🔍 [exportToExcel] Filename:', filename);
    
    if (!data || !Array.isArray(data) || data.length === 0) {
      console.error('🔍 [exportToExcel] Invalid data provided:', data);
      return false;
    }
    
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(data);
    XLSX.utils.book_append_sheet(wb, ws, sheetName);
    
    console.log('🔍 [exportToExcel] Writing file...');
    XLSX.writeFile(wb, `${filename}.xlsx`);
    
    console.log('🔍 [exportToExcel] Export completed successfully');
    return true;
  } catch (error) {
    console.error('🔍 [exportToExcel] Export failed:', error);
    console.error('🔍 [exportToExcel] Error details:', {
      message: error.message,
      stack: error.stack,
      data: data ? data.length : 'undefined'
    });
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

export const prepareEventsForExport = (events, getAttendeeDetails = null) => {
  try {
    console.log('🔍 [prepareEventsForExport] Starting with events:', events);
    
    if (!events || !Array.isArray(events)) {
      console.error('🔍 [prepareEventsForExport] Invalid events data:', events);
      return [];
    }
    
    const preparedData = events.map((event, index) => {
      try {
        if (!event || typeof event !== 'object') {
          console.warn('🔍 [prepareEventsForExport] Invalid event at index:', index, event);
          return {
            'Event Title': 'Invalid Event',
            'Date': '',
            'Location': '',
            'Type': '',
            'Fee': '',
            'Description': '',
            'Total Attendees': 0,
            'Attendees': 'Invalid event data'
          };
        }
        
        return {
          'Event Title': event.title || '',
          'Date': event.date ? new Date(event.date).toLocaleDateString() : '',
          'Location': event.location || '',
          'Type': event.type || '',
          'Fee': event.fee ? `$${parseFloat(event.fee).toFixed(2)}` : 'Free',
          'Description': event.description || '',
          'Total Attendees': event.attendees || 0,
          'Attendees': getAttendeeDetails ? 
            (event.attendees?.map(attendeeId => {
              const attendee = getAttendeeDetails(attendeeId);
              return attendee ? `${attendee.firstName} ${attendee.surname} (${attendee.email})` : 'Unknown attendee';
            }).join(', ') || 'No attendees') : 
            'Attendee details not available'
        };
      } catch (eventError) {
        console.error('🔍 [prepareEventsForExport] Error processing event at index:', index, eventError);
        return {
          'Event Title': 'Error processing event',
          'Date': '',
          'Location': '',
          'Type': '',
          'Fee': '',
          'Description': '',
          'Total Attendees': 0,
          'Attendees': 'Error processing event'
        };
      }
    });
    
    console.log('🔍 [prepareEventsForExport] Prepared data:', preparedData);
    return preparedData;
  } catch (error) {
    console.error('🔍 [prepareEventsForExport] Error preparing events for export:', error);
    return [];
  }
};
const express = require('express');
const db = require('../db');
const { authenticateToken, requireRole } = require('../middleware/auth');

const router = express.Router();

// Get all events
router.get('/', async (req, res) => {
  try {
    const { status, limit } = req.query;
    let query = `
      SELECT e.*, u.first_name, u.last_name as organizer_name
      FROM events e
      LEFT JOIN users u ON e.created_by = u.id
    `;
    
    const params = [];
    let paramCount = 0;

    if (status) {
      paramCount++;
      query += ` WHERE e.status = $${paramCount}`;
      params.push(status);
    }

    query += ' ORDER BY e.date DESC';

    if (limit) {
      paramCount++;
      query += ` LIMIT $${paramCount}`;
      params.push(parseInt(limit));
    }

    const events = await db.query(query, params);
    
    // Get attendee counts for all events
    const attendeeCounts = await db.query(`
      SELECT 
        event_id,
        COUNT(*) as attendee_count,
        COUNT(CASE WHEN checked_in = true THEN 1 END) as checked_in_count
      FROM event_attendees 
      GROUP BY event_id
    `);
    
    // Create a map for quick lookup
    const attendeeMap = {};
    attendeeCounts.rows.forEach(row => {
      attendeeMap[row.event_id] = {
        attendees: parseInt(row.attendee_count),
        checkedInAttendees: parseInt(row.checked_in_count)
      };
    });
    
    // Transform field names to camelCase
    const transformedEvents = events.rows.map(event => ({
      id: event.id,
      title: event.title,
      description: event.description,
      date: event.date,
      location: event.location,
      type: event.type,
      maxAttendees: event.max_attendees,
      registrationDeadline: event.registration_deadline,
      isPublic: event.is_public,
      status: event.status,
      organizerId: event.created_by,
      imageUrl: event.image_url,
      fee: event.fee,
      attendees: attendeeMap[event.id]?.attendees || 0,
      checkedInAttendees: attendeeMap[event.id]?.checkedInAttendees || 0,
      createdAt: event.created_at,
      updatedAt: event.updated_at,
      organizerName: event.organizer_name
    }));

    res.json({ 
      success: true,
      events: transformedEvents 
    });
  } catch (error) {
    console.error('Get events error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Internal server error' 
    });
  }
});

// Get event by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const event = await db.query(`
      SELECT e.*, u.first_name, u.last_name as organizer_name
      FROM events e
      LEFT JOIN users u ON e.created_by = u.id
      WHERE e.id = $1
    `, [id]);

    if (event.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }

    const eventData = event.rows[0];
    
    // Get attendee count for this event
    const attendeeCount = await db.query(`
      SELECT 
        COUNT(*) as attendee_count,
        COUNT(CASE WHEN checked_in = true THEN 1 END) as checked_in_count
      FROM event_attendees 
      WHERE event_id = $1
    `, [id]);
    
    const attendeeData = attendeeCount.rows[0];
    
    // Transform field names to camelCase
    const transformedEvent = {
      id: eventData.id,
      title: eventData.title,
      description: eventData.description,
      date: eventData.date,
      location: eventData.location,
      type: eventData.type,
      maxAttendees: eventData.max_attendees,
      registrationDeadline: eventData.registration_deadline,
      isPublic: eventData.is_public,
      status: eventData.status,
      organizerId: eventData.created_by,
      imageUrl: eventData.image_url,
      fee: eventData.fee,
      paymentUrl: eventData.payment_url,
      attendees: parseInt(attendeeData.attendee_count),
      checkedInAttendees: parseInt(attendeeData.checked_in_count),
      createdAt: eventData.created_at,
      updatedAt: eventData.updated_at
    };

    res.json({ event: transformedEvent });
  } catch (error) {
    console.error('Get event error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create event
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { 
      title, 
      description, 
      date, 
      location, 
      type = 'conference',
      maxAttendees = null,
      registrationDeadline = null,
      isPublic = true,
      status = 'upcoming',
      imageUrl = null,
      fee = 0.00,
      paymentUrl = null
    } = req.body;
    
    // Validate required fields
    if (!title || !date || !location) {
      return res.status(400).json({ 
        error: 'Missing required fields: title, date, and location are required' 
      });
    }

    const newEvent = await db.query(`
      INSERT INTO events (
        title, 
        description, 
        date, 
        location, 
        type,
        max_attendees,
        registration_deadline,
        is_public,
        status,
        created_by,
        image_url,
        fee,
        payment_url
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
      RETURNING *
    `, [
      title, 
      description, 
      date, 
      location, 
      type,
      maxAttendees,
      registrationDeadline,
      isPublic,
      status,
      req.user.id,
      imageUrl,
      fee,
      paymentUrl
    ]);

    const eventData = newEvent.rows[0];
    
    // Transform field names to camelCase
    const transformedEvent = {
      id: eventData.id,
      title: eventData.title,
      description: eventData.description,
      date: eventData.date,
      location: eventData.location,
      type: eventData.type,
      maxAttendees: eventData.max_attendees,
      registrationDeadline: eventData.registration_deadline,
      isPublic: eventData.is_public,
      status: eventData.status,
      organizerId: eventData.created_by,
      imageUrl: eventData.image_url,
      fee: eventData.fee,
      paymentUrl: eventData.payment_url,
      attendees: 0, // New event has no attendees yet
      checkedInAttendees: 0, // New event has no checked-in attendees yet
      createdAt: eventData.created_at,
      updatedAt: eventData.updated_at
    };

    res.status(201).json({ 
      success: true,
      message: 'Event created successfully',
      event: transformedEvent
    });
  } catch (error) {
    console.error('Create event error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Internal server error',
      message: error.message 
    });
  }
});

// Update event
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, date, location, status } = req.body;

    // Check if event exists and user has permission
    const existingEvent = await db.query('SELECT created_by FROM events WHERE id = $1', [id]);
    if (existingEvent.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }

    if (existingEvent.rows[0].created_by !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }

    await db.query(`
      UPDATE events 
      SET title = $1, description = $2, date = $3, location = $4, status = $5, updated_at = NOW()
      WHERE id = $6
    `, [title, description, date, location, status, id]);

    res.json({ message: 'Event updated successfully' });
  } catch (error) {
    console.error('Update event error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete event
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if event exists and user has permission
    const existingEvent = await db.query('SELECT created_by FROM events WHERE id = $1', [id]);
    if (existingEvent.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }

    if (existingEvent.rows[0].created_by !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }

    await db.query('DELETE FROM events WHERE id = $1', [id]);
    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    console.error('Delete event error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Check-in/Check-out attendee
router.post('/:id/checkin', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { attendeeId } = req.body;

    if (!attendeeId) {
      return res.status(400).json({ error: 'Attendee ID is required' });
    }

    // Check if event exists
    const event = await db.query('SELECT checked_in_attendees FROM events WHERE id = $1', [id]);
    if (event.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // Check if user has permission (organizer or admin)
    const eventData = await db.query('SELECT created_by FROM events WHERE id = $1', [id]);
    if (eventData.rows[0].created_by !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }

    const currentCheckedIn = event.rows[0].checked_in_attendees || [];
    const isCheckedIn = currentCheckedIn.includes(attendeeId);
    
    let updatedCheckedIn;
    if (isCheckedIn) {
      // Check out
      updatedCheckedIn = currentCheckedIn.filter(id => id !== attendeeId);
    } else {
      // Check in
      updatedCheckedIn = [...currentCheckedIn, attendeeId];
    }

    await db.query(`
      UPDATE events 
      SET checked_in_attendees = $1, updated_at = NOW()
      WHERE id = $2
    `, [JSON.stringify(updatedCheckedIn), id]);

    res.json({ 
      success: true,
      message: `Attendee ${isCheckedIn ? 'checked out' : 'checked in'} successfully`,
      checkedIn: !isCheckedIn,
      checkedInAttendees: updatedCheckedIn
    });
  } catch (error) {
    console.error('Check-in error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// RSVP for event
router.post('/:id/rsvp', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { action } = req.body; // 'rsvp' or 'cancel'
    const userId = req.user.id;

    // Check if event exists
    const event = await db.query('SELECT id, title, fee, payment_url FROM events WHERE id = $1', [id]);
    if (event.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }

    const eventData = event.rows[0];
    const isPaidEvent = parseFloat(eventData.fee || 0) > 0;

    // Check if user has already RSVPed
    const existingRSVP = await db.query('SELECT payment_status FROM event_attendees WHERE event_id = $1 AND user_id = $2', [id, userId]);

    if (action === 'cancel') {
      // Cancel RSVP - remove from event_attendees
      await db.query('DELETE FROM event_attendees WHERE event_id = $1 AND user_id = $2', [id, userId]);
      message = 'RSVP cancelled successfully';
    } else {
      // RSVP for event - add to event_attendees
      
      // For paid events, check if user has paid
      if (isPaidEvent) {
        if (existingRSVP.rows.length === 0) {
          // User hasn't RSVPed yet - require payment first
          return res.status(402).json({ 
            error: 'Payment required for this event',
            paymentRequired: true,
            paymentUrl: eventData.payment_url,
            eventId: id,
            userId: userId,
            amount: eventData.fee
          });
        } else {
          // User has RSVPed - check payment status
          const paymentStatus = existingRSVP.rows[0].payment_status;
          if (paymentStatus !== 'paid') {
            return res.status(402).json({ 
              error: 'Payment required for this event',
              paymentRequired: true,
              paymentUrl: eventData.payment_url,
              eventId: id,
              userId: userId,
              amount: eventData.fee
            });
          }
        }
      }

      try {
        // Get user details first
        const userDetails = await db.query('SELECT first_name, last_name, email FROM users WHERE id = $1', [userId]);
        if (userDetails.rows.length === 0) {
          return res.status(404).json({ error: 'User not found' });
        }

        const user = userDetails.rows[0];
        const fullName = `${user.first_name} ${user.last_name}`.trim();
        
        // If user already RSVPed but hasn't paid, update payment status
        if (existingRSVP.rows.length > 0) {
          await db.query(
            'UPDATE event_attendees SET payment_status = $1, payment_amount = $2, payment_date = NOW() WHERE event_id = $3 AND user_id = $4', 
            ['paid', eventData.fee, id, userId]
          );
          message = 'Payment confirmed and RSVP successful';
        } else {
          // New RSVP
          await db.query(
            'INSERT INTO event_attendees (event_id, user_id, name, email, payment_status, payment_amount) VALUES ($1, $2, $3, $4, $5, $6)', 
            [id, userId, fullName, user.email, isPaidEvent ? 'paid' : 'free', isPaidEvent ? eventData.fee : 0]
          );
          message = 'RSVP successful';
        }
      } catch (error) {
        if (error.code === '23505') { // Unique constraint violation
          return res.status(400).json({ error: 'You have already RSVPed for this event' });
        }
        throw error;
      }
    }

    // Get updated attendee count
    const attendeeCount = await db.query('SELECT COUNT(*) as count FROM event_attendees WHERE event_id = $1', [id]);
    const updatedAttendees = parseInt(attendeeCount.rows[0].count);

    // Update events table with new count
    await db.query('UPDATE events SET attendees = $1, updated_at = NOW() WHERE id = $2', [updatedAttendees, id]);

    res.json({ 
      success: true,
      message,
      attendees: updatedAttendees,
      isAttending: action !== 'cancel'
    });
  } catch (error) {
    console.error('RSVP error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get event attendees (for admin check-in)
router.get('/:id/attendees', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const { id } = req.params;

    console.log('🔍 [Admin Attendees] Fetching attendees for event:', id);

    // Check if event exists
    const event = await db.query('SELECT id, title FROM events WHERE id = $1', [id]);
    if (event.rows.length === 0) {
      console.log('🔍 [Admin Attendees] Event not found:', id);
      return res.status(404).json({ error: 'Event not found' });
    }

    console.log('🔍 [Admin Attendees] Event found:', event.rows[0]);

    // Get all attendees with user details
    const attendees = await db.query(`
      SELECT
        ea.id,
        ea.user_id,
        ea.checked_in,
        ea.created_at as rsvp_time,
        ea.name,
        ea.email
      FROM event_attendees ea
      WHERE ea.event_id = $1
      ORDER BY ea.created_at ASC
    `, [id]);

    console.log('🔍 [Admin Attendees] Raw attendees from database:', attendees.rows);

    // Transform the data to match expected format
    const transformedAttendees = attendees.rows.map(attendee => {
      const nameParts = attendee.name ? attendee.name.split(' ') : ['', ''];
      const transformed = {
        id: attendee.id,
        user_id: attendee.user_id,
        checked_in: attendee.checked_in,
        rsvp_time: attendee.rsvp_time,
        first_name: nameParts[0] || '',
        last_name: nameParts.slice(1).join(' ') || '',
        email: attendee.email
      };
      console.log('🔍 [Admin Attendees] Transformed attendee:', transformed);
      return transformed;
    });

    console.log('🔍 [Admin Attendees] Final transformed attendees:', transformedAttendees);

    res.json({
      success: true,
      attendees: transformedAttendees
    });
  } catch (error) {
    console.error('🔍 [Admin Attendees] Error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Check if user has RSVPed for an event
router.get('/:id/rsvp-status', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // Check if user has RSVPed
    const rsvpStatus = await db.query(
      'SELECT checked_in, payment_status, payment_amount FROM event_attendees WHERE event_id = $1 AND user_id = $2',
      [id, userId]
    );

    // Get event details to check if it's paid
    const eventDetails = await db.query('SELECT fee FROM events WHERE id = $1', [id]);
    const isPaidEvent = eventDetails.rows.length > 0 && parseFloat(eventDetails.rows[0].fee || 0) > 0;

    res.json({
      success: true,
      hasRSVPed: rsvpStatus.rows.length > 0,
      checkedIn: rsvpStatus.rows.length > 0 ? rsvpStatus.rows[0].checked_in : false,
      paymentStatus: rsvpStatus.rows.length > 0 ? rsvpStatus.rows[0].payment_status : null,
      paymentAmount: rsvpStatus.rows.length > 0 ? rsvpStatus.rows[0].payment_amount : null,
      isPaidEvent: isPaidEvent,
      canRSVP: rsvpStatus.rows.length === 0 || (isPaidEvent && rsvpStatus.rows[0].payment_status === 'paid')
    });
  } catch (error) {
    console.error('Check RSVP status error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Check in attendee (admin only)
router.post('/:id/check-in/:attendeeId', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const { id, attendeeId } = req.params;

    // Check if event exists
    const event = await db.query('SELECT id, title FROM events WHERE id = $1', [id]);
    if (event.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // Check if attendee exists (works for both users and guests)
    const attendee = await db.query('SELECT * FROM event_attendees WHERE event_id = $1 AND id = $2', [id, attendeeId]);
    if (attendee.rows.length === 0) {
      return res.status(404).json({ error: 'Attendee not found' });
    }

    // Update check-in status
    await db.query('UPDATE event_attendees SET checked_in = NOT checked_in WHERE event_id = $1 AND id = $2', [id, attendeeId]);

    // Get updated attendee info
    const updatedAttendee = await db.query(`
      SELECT 
        ea.id,
        ea.user_id,
        ea.checked_in,
        ea.created_at as rsvp_time,
        ea.name,
        ea.email
      FROM event_attendees ea
      WHERE ea.event_id = $1 AND ea.id = $2
    `, [id, attendeeId]);

    if (updatedAttendee.rows.length === 0) {
      return res.status(404).json({ error: 'Attendee not found' });
    }

    const attendeeData = updatedAttendee.rows[0];
    const nameParts = attendeeData.name ? attendeeData.name.split(' ') : ['', ''];

    res.json({
      success: true,
      attendee: {
        id: attendeeData.id,
        user_id: attendeeData.user_id,
        checked_in: attendeeData.checked_in,
        rsvp_time: attendeeData.rsvp_time,
        first_name: nameParts[0] || '',
        last_name: nameParts.slice(1).join(' ') || '',
        email: attendeeData.email
      },
      message: attendeeData.checked_in ? 'Attendee checked in successfully' : 'Attendee check-in cancelled'
    });
  } catch (error) {
    console.error('Check-in error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Confirm payment and allow RSVP
router.post('/:id/confirm-payment', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // Check if event exists and is paid
    const event = await db.query('SELECT fee, payment_url FROM events WHERE id = $1', [id]);
    if (event.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }

    const eventData = event.rows[0];
    const isPaidEvent = parseFloat(eventData.fee || 0) > 0;

    if (!isPaidEvent) {
      return res.status(400).json({ error: 'This event is free' });
    }

    // Check if user has already RSVPed
    const existingRSVP = await db.query('SELECT payment_status FROM event_attendees WHERE event_id = $1 AND user_id = $2', [id, userId]);

    if (existingRSVP.rows.length > 0) {
      // Update payment status
      await db.query(
        'UPDATE event_attendees SET payment_status = $1, payment_amount = $2, payment_date = NOW() WHERE event_id = $3 AND user_id = $4', 
        ['paid', eventData.fee, id, userId]
      );
    } else {
      // Create new RSVP with paid status
      const userDetails = await db.query('SELECT first_name, last_name, email FROM users WHERE id = $1', [userId]);
      if (userDetails.rows.length === 0) {
        return res.status(404).json({ error: 'User not found' });
      }

      const user = userDetails.rows[0];
      const fullName = `${user.first_name} ${user.last_name}`.trim();
      
      await db.query(
        'INSERT INTO event_attendees (event_id, user_id, name, email, payment_status, payment_amount, payment_date) VALUES ($1, $2, $3, $4, $5, $6, NOW())', 
        [id, userId, fullName, user.email, 'paid', eventData.fee]
      );
    }

    // Update event attendee count
    const attendeeCount = await db.query('SELECT COUNT(*) as count FROM event_attendees WHERE event_id = $1', [id]);
    const updatedAttendees = parseInt(attendeeCount.rows[0].count);
    await db.query('UPDATE events SET attendees = $1, updated_at = NOW() WHERE id = $2', [updatedAttendees, id]);

    res.json({ 
      success: true,
      message: 'Payment confirmed and RSVP successful',
      attendees: updatedAttendees
    });
  } catch (error) {
    console.error('Payment confirmation error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Guest RSVP for event
router.post('/:id/guest-rsvp', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { guestData } = req.body;

    console.log('🔍 [Guest RSVP] Received request for event:', id);
    console.log('🔍 [Guest RSVP] Full request body:', req.body);
    console.log('🔍 [Guest RSVP] Guest data:', guestData);

    if (!guestData || !guestData.name || !guestData.email) {
      console.log('🔍 [Guest RSVP] Missing required fields');
      return res.status(400).json({ error: 'Guest name and email are required' });
    }

    // Check if event exists
    const event = await db.query('SELECT attendees, fee, payment_url FROM events WHERE id = $1', [id]);
    if (event.rows.length === 0) {
      console.log('🔍 [Guest RSVP] Event not found:', id);
      return res.status(404).json({ error: 'Event not found' });
    }

    const eventData = event.rows[0];
    console.log('🔍 [Guest RSVP] Event data:', eventData);
    
    // attendees is an integer count, not an array
    const currentAttendees = eventData.attendees || 0;
    const isPaidEvent = parseFloat(eventData.fee || 0) > 0;

    console.log('🔍 [Guest RSVP] Creating guest attendee record...');
    
    // Create a record in event_attendees table for the guest
    const guestAttendee = await db.query(`
      INSERT INTO event_attendees (event_id, user_id, name, email, checked_in, created_at)
      VALUES ($1, $2, $3, $4, $5, NOW())
      RETURNING id, event_id, user_id, name, email, checked_in, created_at
    `, [id, null, guestData.name, guestData.email, false]);

    if (guestAttendee.rows.length === 0) {
      console.log('🔍 [Guest RSVP] Failed to create guest attendee record');
      return res.status(500).json({ error: 'Failed to create guest attendee record' });
    }

    console.log('🔍 [Guest RSVP] Created guest attendee:', guestAttendee.rows[0]);

    // Increment attendee count for guest
    const updatedAttendees = currentAttendees + 1;

    console.log('🔍 [Guest RSVP] Updating event attendee count from', currentAttendees, 'to', updatedAttendees);

    // Update event in database
    await db.query(`
      UPDATE events 
      SET attendees = $1, updated_at = NOW()
      WHERE id = $2
    `, [updatedAttendees, id]);

    console.log('🔍 [Guest RSVP] Event updated successfully');

    res.json({ 
      success: true,
      message: 'Guest RSVP successful',
      attendees: updatedAttendees,
      guestAttendee: guestAttendee.rows[0]
    });
  } catch (error) {
    console.error('Guest RSVP error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router; 
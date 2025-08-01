const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken } = require('../middleware/auth');

// Track post view (called when post is displayed in feed)
router.post('/posts/:id/view', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    
    // Check if post exists
    const postCheck = await db.query(
      'SELECT id FROM community_posts WHERE id = $1',
      [id]
    );
    
    if (postCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Post not found' });
    }
    
    // Check if this user has already viewed this post
    const existingView = await db.query(
      'SELECT id FROM community_post_views WHERE post_id = $1 AND user_id = $2',
      [id, userId]
    );
    
    // Only track view if user hasn't viewed this post before
    if (existingView.rows.length === 0) {
      // Insert view record
      await db.query(
        'INSERT INTO community_post_views (post_id, user_id) VALUES ($1, $2)',
        [id, userId]
      );
      
      // Update the view count in the posts table
      await db.query(
        'UPDATE community_posts SET view_count = (SELECT COUNT(DISTINCT user_id) FROM community_post_views WHERE post_id = $1) WHERE id = $1',
        [id]
      );
    }
    
    res.json({ message: 'View tracked successfully' });
  } catch (error) {
    console.error('Error tracking view:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get posts with pagination and filters
router.get('/posts', authenticateToken, async (req, res) => {
  try {
    const { page = 1, limit = 10, post_type, search, sort = 'newest' } = req.query;
    const offset = (page - 1) * limit;
    
    let query = `
      SELECT 
        cp.*,
        u.first_name,
        u.last_name,
        u.email,
        COUNT(DISTINCT cc.id) as comment_count,
        COUNT(DISTINCT cl.id) as like_count,
        EXISTS(SELECT 1 FROM community_likes WHERE post_id = cp.id AND user_id = $1) as is_liked
      FROM community_posts cp
      LEFT JOIN users u ON cp.user_id = u.id
      LEFT JOIN community_comments cc ON cp.id = cc.post_id AND cc.is_approved = TRUE
      LEFT JOIN community_likes cl ON cp.id = cl.post_id
      WHERE cp.is_approved = TRUE
    `;
    
    const whereConditions = [];
    const queryParams = [req.user.id];
    let paramCount = 1;
    
    if (post_type) {
      paramCount++;
      whereConditions.push(`cp.post_type = $${paramCount}`);
      queryParams.push(post_type);
    }
    
    if (search) {
      paramCount++;
      whereConditions.push(`(cp.title ILIKE $${paramCount} OR cp.content ILIKE $${paramCount})`);
      queryParams.push(`%${search}%`);
    }
    
    if (whereConditions.length > 0) {
      query += ` AND ${whereConditions.join(' AND ')}`;
    }
    
    query += ` GROUP BY cp.id, u.first_name, u.last_name, u.email`;
    
    // Add sorting
    switch (sort) {
      case 'oldest':
        query += ` ORDER BY cp.created_at ASC`;
        break;
      case 'most_liked':
        query += ` ORDER BY like_count DESC, cp.created_at DESC`;
        break;
      case 'most_commented':
        query += ` ORDER BY comment_count DESC, cp.created_at DESC`;
        break;
      default: // newest
        query += ` ORDER BY cp.is_pinned DESC, cp.created_at DESC`;
    }
    
    query += ` LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}`;
    queryParams.push(limit, offset);
    
    const result = await db.query(query, queryParams);
    
    // Transform the data and get comments for each post
    const posts = await Promise.all(result.rows.map(async (row) => {
      // Get approved comments for this post
      const commentsResult = await db.query(`
        SELECT 
          cc.*,
          u.first_name,
          u.last_name,
          u.email,
          COUNT(cl.id) as like_count,
          EXISTS(SELECT 1 FROM community_likes WHERE comment_id = cc.id AND user_id = $1) as is_liked
        FROM community_comments cc
        LEFT JOIN users u ON cc.user_id = u.id
        LEFT JOIN community_likes cl ON cc.id = cl.comment_id
        WHERE cc.post_id = $2 AND cc.is_approved = TRUE
        GROUP BY cc.id, u.first_name, u.last_name, u.email
        ORDER BY cc.created_at ASC
      `, [req.user.id, row.id]);
      
      const comments = commentsResult.rows.map(commentRow => ({
        id: commentRow.id,
        content: commentRow.content,
        is_anonymous: commentRow.is_anonymous,
        created_at: commentRow.created_at,
        updated_at: commentRow.updated_at,
        parent_comment_id: commentRow.parent_comment_id,
        author: {
          id: commentRow.user_id,
          name: commentRow.is_anonymous ? 'Anonymous' : `${commentRow.first_name} ${commentRow.last_name}`,
          email: commentRow.email
        },
        stats: {
          like_count: parseInt(commentRow.like_count) || 0
        },
        is_liked: commentRow.is_liked
      }));
      
      return {
        id: row.id,
        title: row.title,
        content: row.content,
        post_type: row.post_type,
        tags: row.tags || [],
        is_pinned: row.is_pinned,
        is_anonymous: row.is_anonymous,
        is_approved: row.is_approved,
        view_count: row.view_count,
        created_at: row.created_at,
        updated_at: row.updated_at,
        author: {
          id: row.user_id,
          name: row.is_anonymous ? 'Anonymous' : `${row.first_name} ${row.last_name}`,
          email: row.email
        },
        stats: {
          comment_count: parseInt(row.comment_count) || 0,
          like_count: parseInt(row.like_count) || 0
        },
        is_liked: row.is_liked,
        comments
      };
    }));
    
    res.json({ posts, page: parseInt(page), limit: parseInt(limit) });
  } catch (error) {
    console.error('Error fetching posts:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get a single post with comments
router.get('/posts/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    
    // Check if this user has already viewed this post
    const existingView = await db.query(
      'SELECT id FROM community_post_views WHERE post_id = $1 AND user_id = $2',
      [id, userId]
    );
    
    // Only track view if user hasn't viewed this post before
    if (existingView.rows.length === 0) {
      // Insert view record
      await db.query(
        'INSERT INTO community_post_views (post_id, user_id) VALUES ($1, $2)',
        [id, userId]
      );
      
      // Update the view count in the posts table
      await db.query(
        'UPDATE community_posts SET view_count = (SELECT COUNT(DISTINCT user_id) FROM community_post_views WHERE post_id = $1) WHERE id = $1',
        [id]
      );
    }
    
    // Get post details
    const postResult = await db.query(`
      SELECT 
        cp.*,
        u.first_name,
        u.last_name,
        u.email,
        COUNT(DISTINCT cl.id) as like_count,
        EXISTS(SELECT 1 FROM community_likes WHERE post_id = cp.id AND user_id = $1) as is_liked
      FROM community_posts cp
      LEFT JOIN users u ON cp.user_id = u.id
      LEFT JOIN community_likes cl ON cp.id = cl.post_id
      WHERE cp.id = $2
      GROUP BY cp.id, u.first_name, u.last_name, u.email
    `, [req.user.id, id]);
    
    if (postResult.rows.length === 0) {
      return res.status(404).json({ error: 'Post not found' });
    }
    
    const post = postResult.rows[0];
    
    // Get comments for this post
    const commentsResult = await db.query(`
      SELECT 
        cc.*,
        u.first_name,
        u.last_name,
        u.email,
        COUNT(cl.id) as like_count,
        EXISTS(SELECT 1 FROM community_likes WHERE comment_id = cc.id AND user_id = $1) as is_liked
      FROM community_comments cc
      LEFT JOIN users u ON cc.user_id = u.id
      LEFT JOIN community_likes cl ON cc.id = cl.comment_id
      WHERE cc.post_id = $2
      GROUP BY cc.id, u.first_name, u.last_name, u.email
      ORDER BY cc.created_at ASC
    `, [req.user.id, id]);
    
    const comments = commentsResult.rows.map(row => ({
      id: row.id,
      content: row.content,
      is_anonymous: row.is_anonymous,
      created_at: row.created_at,
      updated_at: row.updated_at,
      parent_comment_id: row.parent_comment_id,
      author: {
        id: row.user_id,
        name: row.is_anonymous ? 'Anonymous' : `${row.first_name} ${row.last_name}`,
        email: row.email
      },
      stats: {
        like_count: parseInt(row.like_count) || 0
      },
      is_liked: row.is_liked
    }));
    
    const transformedPost = {
      id: post.id,
      title: post.title,
      content: post.content,
      post_type: post.post_type,
      tags: post.tags || [],
      is_pinned: post.is_pinned,
      is_anonymous: post.is_anonymous,
      is_approved: post.is_approved,
      view_count: post.view_count,
      created_at: post.created_at,
      updated_at: post.updated_at,
      author: {
        id: post.user_id,
        name: post.is_anonymous ? 'Anonymous' : `${post.first_name} ${post.last_name}`,
        email: post.email
      },
      stats: {
        like_count: parseInt(post.like_count) || 0
      },
      is_liked: post.is_liked,
      comments
    };
    
    res.json({ post: transformedPost });
  } catch (error) {
    console.error('Error fetching post:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create a new post
router.post('/posts', authenticateToken, async (req, res) => {
  try {
    console.log('🔍 [Community] Creating post - User ID:', req.user.id);
    console.log('🔍 [Community] Request body:', req.body);
    
    const { title, content, post_type = 'discussion', tags = [], is_anonymous = false } = req.body;
    
    if (!title || !content) {
      console.log('🔍 [Community] Validation failed - missing title or content');
      return res.status(400).json({ error: 'Title and content are required' });
    }
    
    // Check if user is trying to create an announcement
    if (post_type === 'announcement') {
      // Only admins can create announcements
      if (req.user.role !== 'admin') {
        console.log('🔍 [Community] Non-admin user attempted to create announcement');
        return res.status(403).json({ error: 'Only administrators can create announcements' });
      }
    }
    
    // Auto-approve announcements created by admins, otherwise require approval
    const isApproved = (post_type === 'announcement' && req.user.role === 'admin') ? true : false;
    
    console.log('🔍 [Community] Inserting post into database...');
    const result = await db.query(`
      INSERT INTO community_posts (user_id, title, content, post_type, tags, is_anonymous, is_approved, approved_at, approved_by)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `, [
      req.user.id, 
      title, 
      content, 
      post_type, 
      tags, 
      is_anonymous, 
      isApproved,
      isApproved ? new Date() : null,
      isApproved ? req.user.id : null
    ]);
    
    const newPost = result.rows[0];
    console.log('🔍 [Community] Post created in database:', newPost);
    
    // Get user details for the response
    const userResult = await db.query(
      'SELECT first_name, last_name, email FROM users WHERE id = $1',
      [req.user.id]
    );
    
    const user = userResult.rows[0];
    console.log('🔍 [Community] User details:', user);
    
    const transformedPost = {
      id: newPost.id,
      title: newPost.title,
      content: newPost.content,
      post_type: newPost.post_type,
      tags: newPost.tags || [],
      is_pinned: newPost.is_pinned,
      is_anonymous: newPost.is_anonymous,
      is_approved: newPost.is_approved,
      view_count: newPost.view_count,
      created_at: newPost.created_at,
      updated_at: newPost.updated_at,
      author: {
        id: req.user.id,
        name: newPost.is_anonymous ? 'Anonymous' : `${user.first_name} ${user.last_name}`,
        email: user.email
      },
      stats: {
        comment_count: 0,
        like_count: 0
      },
      is_liked: false
    };
    
    console.log('🔍 [Community] Sending response:', transformedPost);
    res.status(201).json({ post: transformedPost });
  } catch (error) {
    console.error('🔍 [Community] Error creating post:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update a post
router.put('/posts/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, post_type, tags, is_anonymous } = req.body;
    
    // Check if user owns the post or is admin
    const ownershipCheck = await db.query(
      'SELECT user_id FROM community_posts WHERE id = $1',
      [id]
    );
    
    if (ownershipCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Post not found' });
    }
    
    // Allow if user owns the post or is admin
    if (ownershipCheck.rows[0].user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'You can only edit your own posts' });
    }
    
    const result = await db.query(`
      UPDATE community_posts 
      SET title = $1, content = $2, post_type = $3, tags = $4, is_anonymous = $5, updated_at = CURRENT_TIMESTAMP
      WHERE id = $6
      RETURNING *
    `, [title, content, post_type, tags, is_anonymous, id]);
    
    const updatedPost = result.rows[0];
    
    res.json({ post: updatedPost });
  } catch (error) {
    console.error('Error updating post:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete a post
router.delete('/posts/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check if user owns the post or is admin
    const ownershipCheck = await db.query(
      'SELECT user_id FROM community_posts WHERE id = $1',
      [id]
    );
    
    if (ownershipCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Post not found' });
    }
    
    // Allow if user owns the post or is admin
    if (ownershipCheck.rows[0].user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'You can only delete your own posts' });
    }
    
    // Delete related records first (due to foreign key constraints)
    // Delete post views
    await db.query('DELETE FROM community_post_views WHERE post_id = $1', [id]);
    
    // Delete likes for comments on this post
    await db.query(`
      DELETE FROM community_likes 
      WHERE comment_id IN (SELECT id FROM community_comments WHERE post_id = $1)
    `, [id]);
    
    // Delete comments
    await db.query('DELETE FROM community_comments WHERE post_id = $1', [id]);
    
    // Delete likes for the post
    await db.query('DELETE FROM community_likes WHERE post_id = $1', [id]);
    
    // Finally delete the post
    await db.query('DELETE FROM community_posts WHERE id = $1', [id]);
    
    res.json({ message: 'Post deleted successfully' });
  } catch (error) {
    console.error('Error deleting post:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create a comment
router.post('/posts/:postId/comments', authenticateToken, async (req, res) => {
  try {
    const { postId } = req.params;
    const { content, parent_comment_id, is_anonymous = false } = req.body;
    
    if (!content) {
      return res.status(400).json({ error: 'Comment content is required' });
    }
    
    // Check if post exists
    const postCheck = await db.query(
      'SELECT id FROM community_posts WHERE id = $1',
      [postId]
    );
    
    if (postCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Post not found' });
    }
    
    const result = await db.query(`
      INSERT INTO community_comments (post_id, user_id, parent_comment_id, content, is_anonymous, is_approved)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `, [postId, req.user.id, parent_comment_id, content, is_anonymous, false]);
    
    const newComment = result.rows[0];
    
    // Get user details for the response
    const userResult = await db.query(
      'SELECT first_name, last_name, email FROM users WHERE id = $1',
      [req.user.id]
    );
    
    const user = userResult.rows[0];
    
    const transformedComment = {
      id: newComment.id,
      content: newComment.content,
      is_anonymous: newComment.is_anonymous,
      created_at: newComment.created_at,
      updated_at: newComment.updated_at,
      parent_comment_id: newComment.parent_comment_id,
      author: {
        id: req.user.id,
        name: newComment.is_anonymous ? 'Anonymous' : `${user.first_name} ${user.last_name}`,
        email: user.email
      },
      stats: {
        like_count: 0
      },
      is_liked: false
    };
    
    res.status(201).json({ comment: transformedComment });
  } catch (error) {
    console.error('Error creating comment:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update a comment
router.put('/comments/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { content } = req.body;
    
    if (!content) {
      return res.status(400).json({ error: 'Comment content is required' });
    }
    
    // Check if user owns the comment or is admin
    const ownershipCheck = await db.query(
      'SELECT user_id FROM community_comments WHERE id = $1',
      [id]
    );
    
    if (ownershipCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Comment not found' });
    }
    
    // Allow if user owns the comment or is admin
    if (ownershipCheck.rows[0].user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'You can only edit your own comments' });
    }
    
    const result = await db.query(`
      UPDATE community_comments 
      SET content = $1, updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING *
    `, [content, id]);
    
    const updatedComment = result.rows[0];
    
    res.json({ comment: updatedComment });
  } catch (error) {
    console.error('Error updating comment:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete a comment
router.delete('/comments/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check if user owns the comment or is admin
    const ownershipCheck = await db.query(
      'SELECT user_id FROM community_comments WHERE id = $1',
      [id]
    );
    
    if (ownershipCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Comment not found' });
    }
    
    // Allow if user owns the comment or is admin
    if (ownershipCheck.rows[0].user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'You can only delete your own comments' });
    }
    
    await db.query('DELETE FROM community_comments WHERE id = $1', [id]);
    
    res.json({ message: 'Comment deleted successfully' });
  } catch (error) {
    console.error('Error deleting comment:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Like/unlike a post
router.post('/posts/:id/like', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check if post exists
    const postCheck = await db.query(
      'SELECT id FROM community_posts WHERE id = $1',
      [id]
    );
    
    if (postCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Post not found' });
    }
    
    // Check if already liked
    const existingLike = await db.query(
      'SELECT id FROM community_likes WHERE post_id = $1 AND user_id = $2',
      [id, req.user.id]
    );
    
    if (existingLike.rows.length > 0) {
      // Unlike
      await db.query(
        'DELETE FROM community_likes WHERE post_id = $1 AND user_id = $2',
        [id, req.user.id]
      );
      res.json({ liked: false, message: 'Post unliked' });
    } else {
      // Like
      await db.query(
        'INSERT INTO community_likes (post_id, user_id) VALUES ($1, $2)',
        [id, req.user.id]
      );
      res.json({ liked: true, message: 'Post liked' });
    }
  } catch (error) {
    console.error('Error toggling like:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Like/unlike a comment
router.post('/comments/:id/like', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check if comment exists
    const commentCheck = await db.query(
      'SELECT id FROM community_comments WHERE id = $1',
      [id]
    );
    
    if (commentCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Comment not found' });
    }
    
    // Check if already liked
    const existingLike = await db.query(
      'SELECT id FROM community_likes WHERE comment_id = $1 AND user_id = $2',
      [id, req.user.id]
    );
    
    if (existingLike.rows.length > 0) {
      // Unlike
      await db.query(
        'DELETE FROM community_likes WHERE comment_id = $1 AND user_id = $2',
        [id, req.user.id]
      );
      res.json({ liked: false, message: 'Comment unliked' });
    } else {
      // Like
      await db.query(
        'INSERT INTO community_likes (comment_id, user_id) VALUES ($1, $2)',
        [id, req.user.id]
      );
      res.json({ liked: true, message: 'Comment liked' });
    }
  } catch (error) {
    console.error('Error toggling like:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Admin: Get pending posts for approval
router.get('/admin/pending-posts', authenticateToken, async (req, res) => {
  try {
    // Check if user is admin
    const userCheck = await db.query(`
      SELECT u.role, up.admin_role 
      FROM users u 
      LEFT JOIN user_profiles up ON u.id = up.user_id 
      WHERE u.id = $1
    `, [req.user.id]);
    
    if (userCheck.rows.length === 0 || 
        (userCheck.rows[0].role !== 'admin' && userCheck.rows[0].admin_role !== 'admin')) {
      return res.status(403).json({ error: 'Admin access required' });
    }
    
    const result = await db.query(`
      SELECT 
        cp.*,
        u.first_name,
        u.last_name,
        u.email
      FROM community_posts cp
      LEFT JOIN users u ON cp.user_id = u.id
      WHERE cp.is_approved IS NULL OR cp.is_approved = FALSE
      ORDER BY cp.created_at DESC
    `);
    
    const pendingPosts = result.rows.map(row => ({
      id: row.id,
      title: row.title,
      content: row.content,
      post_type: row.post_type,
      tags: row.tags || [],
      is_anonymous: row.is_anonymous,
      created_at: row.created_at,
      author: {
        id: row.user_id,
        name: row.is_anonymous ? 'Anonymous' : `${row.first_name} ${row.last_name}`,
        email: row.email
      }
    }));
    
    res.json({ posts: pendingPosts });
  } catch (error) {
    console.error('Error fetching pending posts:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Admin: Get pending comments for approval
router.get('/admin/pending-comments', authenticateToken, async (req, res) => {
  try {
    // Check if user is admin
    const userCheck = await db.query(`
      SELECT u.role, up.admin_role 
      FROM users u 
      LEFT JOIN user_profiles up ON u.id = up.user_id 
      WHERE u.id = $1
    `, [req.user.id]);
    
    if (userCheck.rows.length === 0 || 
        (userCheck.rows[0].role !== 'admin' && userCheck.rows[0].admin_role !== 'admin')) {
      return res.status(403).json({ error: 'Admin access required' });
    }
    
    const result = await db.query(`
      SELECT 
        cc.*,
        u.first_name,
        u.last_name,
        u.email,
        cp.title as post_title,
        cp.content as post_content,
        cp.post_type as post_type,
        cp.created_at as post_created_at,
        cp.is_anonymous as post_is_anonymous,
        post_author.first_name as post_author_first_name,
        post_author.last_name as post_author_last_name,
        post_author.email as post_author_email
      FROM community_comments cc
      LEFT JOIN users u ON cc.user_id = u.id
      LEFT JOIN community_posts cp ON cc.post_id = cp.id
      LEFT JOIN users post_author ON cp.user_id = post_author.id
      WHERE cc.is_approved IS NULL OR cc.is_approved = FALSE
      ORDER BY cc.created_at DESC
    `);
    
    const pendingComments = result.rows.map(row => ({
      id: row.id,
      content: row.content,
      is_anonymous: row.is_anonymous,
      created_at: row.created_at,
      post: {
        id: row.post_id,
        title: row.post_title,
        content: row.post_content,
        post_type: row.post_type,
        created_at: row.post_created_at,
        is_anonymous: row.post_is_anonymous,
        author: {
          name: row.post_is_anonymous ? 'Anonymous' : `${row.post_author_first_name} ${row.post_author_last_name}`,
          email: row.post_author_email
        }
      },
      author: {
        id: row.user_id,
        name: row.is_anonymous ? 'Anonymous' : `${row.first_name} ${row.last_name}`,
        email: row.email
      }
    }));
    
    res.json({ comments: pendingComments });
  } catch (error) {
    console.error('Error fetching pending comments:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Admin: Approve a post
router.post('/admin/posts/:id/approve', authenticateToken, async (req, res) => {
  try {
    // Check if user is admin
    const userCheck = await db.query(`
      SELECT u.role, up.admin_role 
      FROM users u 
      LEFT JOIN user_profiles up ON u.id = up.user_id 
      WHERE u.id = $1
    `, [req.user.id]);
    
    if (userCheck.rows.length === 0 || 
        (userCheck.rows[0].role !== 'admin' && userCheck.rows[0].admin_role !== 'admin')) {
      return res.status(403).json({ error: 'Admin access required' });
    }
    
    const { id } = req.params;
    
    await db.query(`
      UPDATE community_posts 
      SET is_approved = TRUE, approved_at = NOW(), approved_by = $1
      WHERE id = $2
    `, [req.user.id, id]);
    
    res.json({ message: 'Post approved successfully' });
  } catch (error) {
    console.error('Error approving post:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Admin: Reject a post
router.post('/admin/posts/:id/reject', authenticateToken, async (req, res) => {
  try {
    // Check if user is admin
    const userCheck = await db.query(`
      SELECT u.role, up.admin_role 
      FROM users u 
      LEFT JOIN user_profiles up ON u.id = up.user_id 
      WHERE u.id = $1
    `, [req.user.id]);
    
    if (userCheck.rows.length === 0 || 
        (userCheck.rows[0].role !== 'admin' && userCheck.rows[0].admin_role !== 'admin')) {
      return res.status(403).json({ error: 'Admin access required' });
    }
    
    const { id } = req.params;
    const { reason } = req.body;
    
    await db.query(`
      UPDATE community_posts 
      SET is_approved = FALSE, approved_at = NOW(), approved_by = $1, rejection_reason = $2
      WHERE id = $3
    `, [req.user.id, reason, id]);
    
    res.json({ message: 'Post rejected successfully' });
  } catch (error) {
    console.error('Error rejecting post:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Admin: Approve a comment
router.post('/admin/comments/:id/approve', authenticateToken, async (req, res) => {
  try {
    // Check if user is admin
    const userCheck = await db.query(`
      SELECT u.role, up.admin_role 
      FROM users u 
      LEFT JOIN user_profiles up ON u.id = up.user_id 
      WHERE u.id = $1
    `, [req.user.id]);
    
    if (userCheck.rows.length === 0 || 
        (userCheck.rows[0].role !== 'admin' && userCheck.rows[0].admin_role !== 'admin')) {
      return res.status(403).json({ error: 'Admin access required' });
    }
    
    const { id } = req.params;
    
    await db.query(`
      UPDATE community_comments 
      SET is_approved = TRUE, approved_at = NOW(), approved_by = $1
      WHERE id = $2
    `, [req.user.id, id]);
    
    res.json({ message: 'Comment approved successfully' });
  } catch (error) {
    console.error('Error approving comment:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Admin: Reject a comment
router.post('/admin/comments/:id/reject', authenticateToken, async (req, res) => {
  try {
    // Check if user is admin
    const userCheck = await db.query(`
      SELECT u.role, up.admin_role 
      FROM users u 
      LEFT JOIN user_profiles up ON u.id = up.user_id 
      WHERE u.id = $1
    `, [req.user.id]);
    
    if (userCheck.rows.length === 0 || 
        (userCheck.rows[0].role !== 'admin' && userCheck.rows[0].admin_role !== 'admin')) {
      return res.status(403).json({ error: 'Admin access required' });
    }
    
    const { id } = req.params;
    const { reason } = req.body;
    
    await db.query(`
      UPDATE community_comments 
      SET is_approved = FALSE, approved_at = NOW(), approved_by = $1, rejection_reason = $2
      WHERE id = $3
    `, [req.user.id, reason, id]);
    
    res.json({ message: 'Comment rejected successfully' });
  } catch (error) {
    console.error('Error rejecting comment:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router; 
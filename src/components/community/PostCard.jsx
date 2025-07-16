import React, { useState } from "react";
import { motion } from "framer-motion";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { MessageCircle, ThumbsUp, Trash2, UserCircle, Check, X } from "lucide-react";
import CommentSection from "@/components/community/CommentSection";
import { useToast } from "@/components/ui/use-toast";

const PostCard = ({ post, currentUser, alumni, onLike, onCommentAdded, onDeletePost, canModerate, onApprove, onReject }) => {
  const [showComments, setShowComments] = useState(false);
  const { toast } = useToast();

  const author = alumni.find(a => a.id === post.authorId);
  const authorName = author ? author.name : "Unknown User";
  const authorAvatar = author ? author.profilePicture : "";
  const authorInitials = authorName.split(' ').map(n => n[0]).join('').toUpperCase();

  const handleLikeClick = () => {
    if (!currentUser) {
      toast({ title: "Login Required", description: "Please log in to like posts.", variant: "destructive" });
      return;
    }
    onLike(post.id);
  };

  const handleCommentClick = () => {
    if (!currentUser) {
      toast({ title: "Login Required", description: "Please log in to comment.", variant: "destructive" });
      return;
    }
    setShowComments(!showComments);
  };

  const handleDeleteClick = () => {
    if (canModerate) {
      onDeletePost(post.id);
    } else {
      toast({ title: "Permission Denied", description: "You do not have permission to delete this post.", variant: "destructive" });
    }
  };

  const handleApproveClick = () => {
    if (canModerate && onApprove) {
      onApprove(post.id);
    }
  };

  const handleRejectClick = () => {
    if (canModerate && onReject) {
      onReject(post.id);
    }
  };

  const isPendingDiscussion = post.type === 'discussion' && !post.is_approved;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className={`bg-white dark:bg-slate-800 shadow-lg rounded-xl overflow-hidden ${isPendingDiscussion && canModerate ? 'border-2 border-yellow-400 dark:border-yellow-500' : ''}`}>
        {isPendingDiscussion && canModerate && (
          <div className="bg-yellow-400 dark:bg-yellow-500 text-yellow-900 dark:text-yellow-50 text-sm font-bold text-center py-1">
            Pending Approval
          </div>
        )}
        <CardHeader className="p-4 sm:p-6 border-b dark:border-slate-700">
          <div className="flex items-center space-x-3">
            <Avatar className="h-10 w-10 sm:h-12 sm:w-12">
              <AvatarImage src={authorAvatar} alt={authorName} />
              <AvatarFallback className="bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-gray-300">
                {authorInitials || <UserCircle />}
              </AvatarFallback>
            </Avatar>
            <div>
              <CardTitle className="text-base sm:text-lg font-semibold text-gray-800 dark:text-gray-100">{authorName}</CardTitle>
              <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
                Posted on {new Date(post.timestamp).toLocaleString()}
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-4 sm:p-6">
          <p className="text-gray-700 dark:text-gray-200 whitespace-pre-wrap text-sm sm:text-base leading-relaxed">
            {post.content}
          </p>
          {post.imageUrl && (
            <div className="mt-4 rounded-lg overflow-hidden max-h-96">
              <img src={post.imageUrl} alt="Post attachment" className="w-full h-full object-contain" />
            </div>
          )}
        </CardContent>
        <CardFooter className="p-3 sm:p-4 bg-gray-50 dark:bg-slate-700/50 border-t dark:border-slate-700 flex justify-between items-center">
          <div className="flex space-x-2 sm:space-x-3">
            <Button variant="ghost" size="sm" onClick={handleLikeClick} className="text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-600">
              <ThumbsUp className="h-4 w-4 sm:h-5 sm:w-5 mr-1 sm:mr-2" />
              <span className="text-xs sm:text-sm">Like ({post.likes || 0})</span>
            </Button>
            <Button variant="ghost" size="sm" onClick={handleCommentClick} className="text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-600">
              <MessageCircle className="h-4 w-4 sm:h-5 sm:w-5 mr-1 sm:mr-2" />
              <span className="text-xs sm:text-sm">Comment ({post.comments?.length || 0})</span>
            </Button>
          </div>
          {canModerate && (
            <div className="flex items-center space-x-2">
              {isPendingDiscussion && (
                <>
                  <Button variant="ghost" size="sm" onClick={handleApproveClick} className="text-green-600 hover:bg-green-100 dark:text-green-400 dark:hover:bg-green-900/30">
                    <Check className="h-4 w-4 sm:h-5 sm:w-5 mr-1 sm:mr-2" />
                    <span className="text-xs sm:text-sm">Approve</span>
                  </Button>
                  <Button variant="ghost" size="sm" onClick={handleRejectClick} className="text-red-500 hover:bg-red-100 dark:text-red-400 dark:hover:bg-red-900/30">
                    <X className="h-4 w-4 sm:h-5 sm:w-5 mr-1 sm:mr-2" />
                    <span className="text-xs sm:text-sm">Reject</span>
                  </Button>
                </>
              )}
              <Button variant="ghost" size="sm" onClick={handleDeleteClick} className="text-red-500 hover:bg-red-100 dark:text-red-400 dark:hover:bg-red-900/30">
                <Trash2 className="h-4 w-4 sm:h-5 sm:w-5 mr-1 sm:mr-2" />
                <span className="text-xs sm:text-sm">Delete</span>
              </Button>
            </div>
          )}
        </CardFooter>
        {showComments && currentUser && (
          <CommentSection
            postId={post.id}
            comments={post.comments || []}
            currentUser={currentUser}
            alumni={alumni}
            onCommentAdded={onCommentAdded}
          />
        )}
      </Card>
    </motion.div>
  );
};

export default PostCard;
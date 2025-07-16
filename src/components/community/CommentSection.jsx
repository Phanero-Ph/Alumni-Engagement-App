import React, { useState } from 'react';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User, Send, Loader2 } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { fetchData, saveData, STORAGE_KEYS } from "@/lib/storage";

const CommentSection = ({ postId, comments, currentUser, onCommentAdded, alumni }) => {
  const [commentContent, setCommentContent] = useState("");
  const [isCommenting, setIsCommenting] = useState(false);
  const { toast } = useToast();

  const getAuthorInfo = (authorId) => {
    const author = alumni.find(person => person.id === authorId);
    return author || { name: "Unknown User", profilePicture: null, avatar: null };
  };

  const handleCommentSubmit = async () => {
    if (!commentContent.trim()) {
      toast({
        title: "Empty comment",
        description: "Please enter some content for your comment.",
        variant: "destructive",
      });
      return;
    }

    if (!currentUser) {
      toast({
        title: "Authentication required",
        description: "Please log in to comment.",
        variant: "destructive",
      });
      return;
    }

    setIsCommenting(true);
    const newComment = {
      id: `comment_${Date.now()}`,
      authorId: currentUser.id,
      content: commentContent.trim(),
      timestamp: new Date().toISOString(),
    };

    try {
      const existingPosts = await fetchData(STORAGE_KEYS.POSTS) || [];
      const updatedPosts = existingPosts.map(p => {
        if (p.id === postId) {
          return { ...p, comments: [...(p.comments || []), newComment] };
        }
        return p;
      });
      await saveData(STORAGE_KEYS.POSTS, updatedPosts);
      
      setCommentContent("");
      if (onCommentAdded) {
        onCommentAdded(postId, newComment);
      }
      
      toast({
        title: "Success",
        description: "Your comment has been added.",
      });
    } catch (err) {
      console.error("Failed to save comment:", err);
      toast({
        title: "Error",
        description: "Failed to add your comment. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsCommenting(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  return (
    <div className="w-full pt-4">
      {comments?.length > 0 && (
        <div className="w-full space-y-4 mb-4">
          {comments.map((comment) => {
            const commentAuthor = getAuthorInfo(comment.authorId);
            return (
              <div key={comment.id} className="flex">
                <Avatar className="h-8 w-8 mr-3 flex-shrink-0">
                  <AvatarImage src={commentAuthor.profilePicture || commentAuthor.avatar} alt={commentAuthor.name} />
                  <AvatarFallback>{commentAuthor.name?.charAt(0) || '?'}</AvatarFallback>
                </Avatar>
                <div className="flex-grow bg-gray-50 dark:bg-slate-700 p-3 rounded-lg">
                  <div className="flex justify-between items-start">
                    <h5 className="font-medium text-sm text-gray-800 dark:text-gray-200">{commentAuthor.name}</h5>
                    <span className="text-xs text-gray-500 dark:text-gray-400">{formatDate(comment.timestamp)}</span>
                  </div>
                  <p className="text-sm mt-1 whitespace-pre-line text-gray-700 dark:text-gray-300">{comment.content}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="flex">
        <Avatar className="h-8 w-8 mr-3 flex-shrink-0">
          <AvatarImage src={currentUser?.profilePicture || currentUser?.avatar} alt={currentUser?.name} />
          <AvatarFallback>
            <User className="h-4 w-4" />
          </AvatarFallback>
        </Avatar>
        <div className="flex-grow flex">
          <Input
            placeholder="Write a comment..."
            value={commentContent}
            onChange={(e) => setCommentContent(e.target.value)}
            className="rounded-r-none dark:bg-slate-700 dark:border-slate-600 dark:text-gray-200"
            disabled={isCommenting || !currentUser}
          />
          <Button
            variant="default"
            size="icon"
            className="rounded-l-none flex-shrink-0"
            onClick={handleCommentSubmit}
            disabled={isCommenting || !currentUser || !commentContent.trim()}
          >
            {isCommenting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CommentSection;
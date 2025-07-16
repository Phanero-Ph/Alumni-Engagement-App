import React, { useState } from 'react';
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User, Loader2 } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { fetchData, saveData, STORAGE_KEYS } from "@/lib/storage";

const CreatePostForm = ({ currentUser, onPostCreated, postType = "feed" }) => {
  const [content, setContent] = useState("");
  const [isPosting, setIsPosting] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!content.trim()) {
      toast({
        title: "Empty post",
        description: "Please enter some content.",
        variant: "destructive",
      });
      return;
    }

    if (!currentUser) {
      toast({
        title: "Authentication required",
        description: "Please log in to create a post.",
        variant: "destructive",
      });
      return;
    }

    setIsPosting(true);
    const isDiscussion = postType === "discussion";
    const newPost = {
      id: `${postType}_${Date.now()}`,
      authorId: currentUser.id,
      content: content.trim(),
      timestamp: new Date().toISOString(),
      likes: 0,
      comments: [],
      type: postType,
      is_approved: !isDiscussion,
    };

    try {
      const existingPosts = await fetchData(STORAGE_KEYS.POSTS) || [];
      const updatedPosts = [newPost, ...existingPosts];
      await saveData(STORAGE_KEYS.POSTS, updatedPosts);
      
      setContent("");
      if (onPostCreated) {
        onPostCreated(newPost);
      }
      
      if (isDiscussion) {
        toast({
          title: "Discussion Submitted",
          description: "Your discussion topic has been submitted for approval.",
        });
      } else {
        toast({
          title: "Success",
          description: `Your ${postType === "question" ? "question" : "post"} has been published.`,
        });
      }
    } catch (err) {
      console.error(`Failed to save ${postType}:`, err);
      toast({
        title: "Error",
        description: `Failed to publish your ${postType === "question" ? "question" : "post"}. Please try again.`,
        variant: "destructive",
      });
    } finally {
      setIsPosting(false);
    }
  };

  let placeholderText = "What's on your mind? Share news, ask questions, or connect...";
  if (postType === "discussion") {
    placeholderText = "Start a new discussion topic... (will be reviewed by an admin before publishing)";
  } else if (postType === "question") {
    placeholderText = "Ask a question to the community...";
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="flex gap-4">
        <Avatar className="h-10 w-10 flex-shrink-0">
          <AvatarImage src={currentUser?.profilePicture || currentUser?.avatar} alt={currentUser?.name} />
          <AvatarFallback>
            <User className="h-5 w-5" />
          </AvatarFallback>
        </Avatar>
        <div className="flex-grow">
          <Textarea
            placeholder={placeholderText}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            disabled={isPosting || !currentUser}
            rows={3}
          />
        </div>
      </div>
      <div className="flex justify-end mt-4">
        <Button 
          type="submit" 
          disabled={isPosting || !currentUser || !content.trim()}
        >
          {isPosting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Posting...
            </>
          ) : (
            `Post ${postType === "question" ? "Question" : (postType === "discussion" ? "Discussion" : "")}`.trim() || "Post"
          )}
        </Button>
      </div>
    </form>
  );
};

export default CreatePostForm;
import { useState } from "react";
import {
  useListAnnouncements,
  useCreateAnnouncement,
  useDeleteAnnouncement,
  getListAnnouncementsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Plus, Megaphone, Trash2, Loader2, Pin } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";

const schema = z.object({
  title: z.string().min(2, "Title required"),
  content: z.string().min(5, "Content required"),
  audience: z.enum(["all", "students", "teachers", "parents"]),
  isPinned: z.boolean().default(false),
});

type FormValues = z.infer<typeof schema>;

const audienceColors: Record<string, string> = {
  all: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  students: "bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400",
  teachers: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  parents: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
};

export default function AnnouncementsPage() {
  const [open, setOpen] = useState(false);
  const qc = useQueryClient();

  const { data: announcements = [], isLoading } = useListAnnouncements();
  const createAnnouncement = useCreateAnnouncement();
  const deleteAnnouncement = useDeleteAnnouncement();

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { title: "", content: "", audience: "all", isPinned: false },
  });

  const onSubmit = (data: FormValues) => {
    createAnnouncement.mutate({ data: data as any }, {
      onSuccess: () => {
        toast.success("Announcement published");
        qc.invalidateQueries({ queryKey: getListAnnouncementsQueryKey() });
        setOpen(false);
        form.reset();
      },
      onError: (e) => toast.error(e.message || "Failed to create announcement"),
    });
  };

  const handleDelete = (id: number, title: string) => {
    deleteAnnouncement.mutate({ id }, {
      onSuccess: () => {
        toast.success(`"${title}" deleted`);
        qc.invalidateQueries({ queryKey: getListAnnouncementsQueryKey() });
      },
      onError: () => toast.error("Failed to delete announcement"),
    });
  };

  const list = announcements as any[];
  const pinned = list.filter(a => a.isPinned);
  const regular = list.filter(a => !a.isPinned);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Announcements</h1>
          <p className="text-sm text-muted-foreground mt-1">{list.length} announcements total</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button data-testid="new-announcement-btn">
              <Plus className="w-4 h-4 mr-2" />
              New Announcement
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Create Announcement</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField control={form.control} name="title" render={({ field }) => (
                  <FormItem><FormLabel>Title</FormLabel><FormControl><Input placeholder="Annual Sports Day..." {...field} data-testid="announcement-title" /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="content" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Content</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Announcement details..." rows={4} {...field} data-testid="announcement-content" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <div className="grid grid-cols-2 gap-4">
                  <FormField control={form.control} name="audience" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Audience</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                        <SelectContent>
                          <SelectItem value="all">Everyone</SelectItem>
                          <SelectItem value="students">Students</SelectItem>
                          <SelectItem value="teachers">Teachers</SelectItem>
                          <SelectItem value="parents">Parents</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="isPinned" render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Pin Announcement</FormLabel>
                      <div className="flex items-center gap-2 mt-2">
                        <FormControl>
                          <Switch checked={field.value} onCheckedChange={field.onChange} />
                        </FormControl>
                        <span className="text-sm text-muted-foreground">Show at top</span>
                      </div>
                    </FormItem>
                  )} />
                </div>
                <Button type="submit" className="w-full" disabled={createAnnouncement.isPending}>
                  {createAnnouncement.isPending ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Publishing...</> : "Publish Announcement"}
                </Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-32 w-full rounded-xl" />)}
        </div>
      ) : list.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <Megaphone className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-muted-foreground text-sm">No announcements yet</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {pinned.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3 flex items-center gap-2">
                <Pin className="w-3.5 h-3.5" /> Pinned
              </h2>
              <div className="space-y-3">
                {pinned.map(a => (
                  <AnnouncementCard key={a.id} announcement={a} onDelete={handleDelete} audienceColors={audienceColors} />
                ))}
              </div>
            </div>
          )}
          {regular.length > 0 && (
            <div>
              {pinned.length > 0 && (
                <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">Recent</h2>
              )}
              <div className="space-y-3">
                {regular.map(a => (
                  <AnnouncementCard key={a.id} announcement={a} onDelete={handleDelete} audienceColors={audienceColors} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function AnnouncementCard({
  announcement: a,
  onDelete,
  audienceColors,
}: {
  announcement: any;
  onDelete: (id: number, title: string) => void;
  audienceColors: Record<string, string>;
}) {
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <Card className={a.isPinned ? "border-primary/30 bg-primary/5" : ""}>
        <CardContent className="p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                {a.isPinned && <Pin className="w-3.5 h-3.5 text-primary flex-shrink-0" />}
                <h3 className="font-semibold text-sm">{a.title}</h3>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${audienceColors[a.audience] ?? ""}`}>
                  {a.audience === "all" ? "Everyone" : a.audience}
                </span>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">{a.content}</p>
              <p className="text-xs text-muted-foreground mt-2">
                By {a.authorName} · {new Date(a.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
              </p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-muted-foreground hover:text-destructive flex-shrink-0"
              onClick={() => onDelete(a.id, a.title)}
              data-testid={`delete-announcement-${a.id}`}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

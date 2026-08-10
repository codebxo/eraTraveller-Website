import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, ClipboardList, ImagePlus, LogOut, MessageCircle, Package, Pencil, Plus, RefreshCw, Star, Trash2, Upload, Users, X } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";

export const Route = createFileRoute("/admin")({ component: AdminPage });

type PackageRow = {
  id: string; slug: string; title: string; destination: string; country: string; days: number; nights: number; price: number; discount_price: number | null;
  short_description: string; overview: string; highlights: string[]; images: string[]; included: string[]; excluded: string[]; important_info: string[]; terms: string[]; cancellation_policy: string[];
  categories: string[]; featured: boolean; published: boolean;
};

const emptyPackage: Partial<PackageRow> = { slug: "", title: "", destination: "", country: "", days: 1, nights: 0, price: 0, discount_price: null, short_description: "", overview: "", highlights: [], images: [], included: [], excluded: [], important_info: [], terms: [], cancellation_policy: [], categories: ["International"], featured: false, published: true };

function AdminPage() {
  const [session, setSession] = useState<any>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [tab, setTab] = useState("packages");
  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);
  if (!supabase) return <ConfigMissing />;
  if (!session) return <Login email={email} password={password} setEmail={setEmail} setPassword={setPassword} onLogin={async () => { const { error } = await supabase.auth.signInWithPassword({ email, password }); if (error) toast.error(error.message); else toast.success("Signed in"); }} />;
  return (
    <div className="min-h-screen bg-secondary/30 px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div><p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">eraTraveller</p><h1 className="font-display text-3xl font-extrabold">Admin Dashboard</h1><p className="text-sm text-muted-foreground">Manage packages, destinations, enquiries, tickets, reviews and gallery.</p></div>
          <div className="flex gap-2"><Button variant="outline" asChild><Link to="/">View website</Link></Button><Button variant="outline" onClick={() => supabase.auth.signOut()}><LogOut className="mr-2 size-4"/>Sign out</Button></div>
        </div>
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="flex h-auto flex-wrap justify-start gap-1">
            <TabsTrigger value="packages"><Package className="mr-2 size-4"/>Packages</TabsTrigger>
            <TabsTrigger value="destinations"><MapPinIcon/>Destinations</TabsTrigger>
            <TabsTrigger value="quotes"><MessageCircle className="mr-2 size-4"/>Quotes</TabsTrigger>
            <TabsTrigger value="tickets"><ClipboardList className="mr-2 size-4"/>Tickets</TabsTrigger>
            <TabsTrigger value="reviews"><Star className="mr-2 size-4"/>Reviews</TabsTrigger>
            <TabsTrigger value="gallery"><ImagePlus className="mr-2 size-4"/>Gallery</TabsTrigger>
          </TabsList>
          <TabsContent value="packages" className="mt-6"><PackagesManager /></TabsContent>
          <TabsContent value="destinations" className="mt-6"><DestinationsManager /></TabsContent>
          <TabsContent value="quotes" className="mt-6"><QuotesManager /></TabsContent>
          <TabsContent value="tickets" className="mt-6"><TicketsManager /></TabsContent>
          <TabsContent value="reviews" className="mt-6"><ReviewsManager /></TabsContent>
          <TabsContent value="gallery" className="mt-6"><GalleryManager /></TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

function MapPinIcon(){ return <span className="mr-2 inline-flex size-4 items-center justify-center">⌖</span>; }
function ConfigMissing() { return <div className="flex min-h-screen items-center justify-center p-6"><Card className="max-w-lg"><CardHeader><CardTitle>Admin is not configured</CardTitle></CardHeader><CardContent><p className="text-sm text-muted-foreground">Add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> to Render environment variables, then redeploy.</p></CardContent></Card></div>; }
function Login({email,password,setEmail,setPassword,onLogin}: any) { return <div className="flex min-h-screen items-center justify-center bg-secondary/30 p-4"><Card className="w-full max-w-md"><CardHeader><CardTitle className="font-display text-2xl">eraTraveller Admin</CardTitle><p className="text-sm text-muted-foreground">Sign in to manage your website.</p></CardHeader><CardContent className="space-y-4"><Input type="email" placeholder="Admin email" value={email} onChange={e=>setEmail(e.target.value)}/><Input type="password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} onKeyDown={e=>e.key==="Enter"&&onLogin()}/><Button className="w-full brand-gradient" onClick={onLogin}>Sign in</Button></CardContent></Card></div>; }


function DestinationsManager(){
  const [rows,setRows]=useState<any[]>([]); const [editing,setEditing]=useState<any|null>(null);
  const load=async()=>{const {data,error}=await supabase!.from("destinations").select("*").order("name"); if(error) toast.error(error.message); else setRows(data??[])};
  useEffect(()=>{load()},[]);
  const save=async()=>{if(!editing?.name||!editing?.slug){toast.error("Name and slug are required");return} const payload={slug:editing.slug,name:editing.name,country:editing.country||"",image:editing.image||"",package_count:Number(editing.package_count||0),blurb:editing.blurb||""}; const q=editing.id?supabase!.from("destinations").update(payload).eq("id",editing.id):supabase!.from("destinations").insert(payload); const {error}=await q; if(error)toast.error(error.message);else{toast.success("Destination saved");setEditing(null);load();}};
  const del=async(id:string)=>{if(!confirm("Delete destination?"))return;const {error}=await supabase!.from("destinations").delete().eq("id",id);if(error)toast.error(error.message);else load()};
  return <div className="grid gap-6 lg:grid-cols-[1fr_360px]"><Card><CardHeader className="flex flex-row items-center justify-between"><CardTitle>Destinations</CardTitle><Button onClick={()=>setEditing({name:"",slug:"",country:"",image:"",package_count:0,blurb:""})}><Plus className="mr-2 size-4"/>Add destination</Button></CardHeader><CardContent className="grid gap-3 sm:grid-cols-2">{rows.map(r=><div key={r.id} className="overflow-hidden rounded-2xl border bg-card"><img src={r.image} className="h-40 w-full object-cover"/><div className="p-4"><div className="font-semibold">{r.name}</div><div className="text-sm text-muted-foreground">{r.country} · {r.package_count||0} packages</div><div className="mt-3 flex gap-2"><Button size="sm" variant="outline" onClick={()=>setEditing(r)}><Pencil className="mr-1 size-3"/>Edit</Button><Button size="sm" variant="outline" onClick={()=>del(r.id)}><Trash2 className="mr-1 size-3"/>Delete</Button></div></div></div>)}{rows.length===0&&<p className="text-sm text-muted-foreground">No manually-created destinations. Homepage destinations are also generated automatically from published packages.</p>}</CardContent></Card>{editing&&<Card><CardHeader><CardTitle>{editing.id?"Edit destination":"New destination"}</CardTitle></CardHeader><CardContent className="space-y-3"><Input placeholder="Destination name" value={editing.name} onChange={e=>setEditing({...editing,name:e.target.value})}/><Input placeholder="Slug" value={editing.slug} onChange={e=>setEditing({...editing,slug:e.target.value})}/><Input placeholder="Country" value={editing.country} onChange={e=>setEditing({...editing,country:e.target.value})}/><Input placeholder="Image URL" value={editing.image} onChange={e=>setEditing({...editing,image:e.target.value})}/><Input type="number" placeholder="Package count" value={editing.package_count} onChange={e=>setEditing({...editing,package_count:Number(e.target.value)})}/><Textarea placeholder="Short description" value={editing.blurb} onChange={e=>setEditing({...editing,blurb:e.target.value})}/><div className="flex gap-2"><Button onClick={save}>Save</Button><Button variant="outline" onClick={()=>setEditing(null)}>Cancel</Button></div></CardContent></Card>}</div>;
}

function QuotesManager(){
  const [rows,setRows]=useState<any[]>([]); const load=async()=>{const {data,error}=await supabase!.from("enquiries").select("*").order("created_at",{ascending:false});if(error)toast.error(error.message);else setRows(data??[])}; useEffect(()=>{load()},[]);
  const status=async(id:string,value:string)=>{const {error}=await supabase!.from("enquiries").update({status:value}).eq("id",id);if(error)toast.error(error.message);else load()};
  const del=async(id:string)=>{if(!confirm("Delete this enquiry?"))return;const {error}=await supabase!.from("enquiries").delete().eq("id",id);if(error)toast.error(error.message);else load()};
  return <RequestTable title="Quote & Enquiry Requests" rows={rows} onStatus={status} onDelete={del} type="quote"/>;
}
function TicketsManager(){
  const [rows,setRows]=useState<any[]>([]); const load=async()=>{const {data,error}=await supabase!.from("ticket_requests").select("*").order("created_at",{ascending:false});if(error)toast.error(error.message);else setRows(data??[])}; useEffect(()=>{load()},[]);
  const status=async(id:string,value:string)=>{const {error}=await supabase!.from("ticket_requests").update({status:value}).eq("id",id);if(error)toast.error(error.message);else load()};
  const del=async(id:string)=>{if(!confirm("Delete this ticket request?"))return;const {error}=await supabase!.from("ticket_requests").delete().eq("id",id);if(error)toast.error(error.message);else load()};
  return <RequestTable title="Ticket Requests" rows={rows} onStatus={status} onDelete={del} type="ticket"/>;
}
function RequestTable({title,rows,onStatus,onDelete,type}:{title:string;rows:any[];onStatus:(id:string,s:string)=>void;onDelete:(id:string)=>void;type:"quote"|"ticket"}){
  const statuses=type==="ticket"?["New","Contacted","Processing","Confirmed","Completed","Cancelled"]:["New","Contacted","Processing","Completed","Cancelled"];
  return <Card><CardHeader className="flex flex-row items-center justify-between"><CardTitle>{title}</CardTitle><Button variant="outline" size="sm" onClick={()=>location.reload()}><RefreshCw className="mr-2 size-4"/>Refresh</Button></CardHeader><CardContent className="space-y-3">{rows.map(r=><div key={r.id} className="rounded-2xl border bg-card p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div><div className="font-semibold">{r.name||"Customer"}</div><div className="text-sm text-muted-foreground">{r.phone} · {r.email}</div><div className="mt-2 text-sm">{type==="ticket"?<>{r.from_city} → {r.to_city} · {r.departure_date}{r.return_date?` to ${r.return_date}`:""} · {r.adults||0} adults</>:<>{r.request||"General enquiry"} · {r.payload?.travelers||2} travelers {r.payload?.travelDate?`· ${r.payload.travelDate}`:""}</>}</div>{r.special_request&&<p className="mt-2 text-sm text-muted-foreground">{r.special_request}</p>}{r.payload?.message&&<p className="mt-2 text-sm text-muted-foreground">{r.payload.message}</p>}</div><div className="flex items-center gap-2"><select value={r.status||"New"} onChange={e=>onStatus(r.id,e.target.value)} className="h-9 rounded-md border border-input bg-background px-2 text-sm">{statuses.map(s=><option key={s}>{s}</option>)}</select><Button size="icon" variant="ghost" onClick={()=>onDelete(r.id)}><Trash2 className="size-4"/></Button></div></div></div>)}{rows.length===0&&<p className="py-10 text-center text-sm text-muted-foreground">No requests yet.</p>}</CardContent></Card>;
}

function ReviewsManager(){
  const [rows,setRows]=useState<any[]>([]); const load=async()=>{const {data,error}=await supabase!.from("reviews").select("*").order("created_at",{ascending:false});if(error)toast.error(error.message);else setRows(data??[])}; useEffect(()=>{load()},[]);
  const update=async(id:string,patch:any)=>{const {error}=await supabase!.from("reviews").update(patch).eq("id",id);if(error)toast.error(error.message);else{toast.success("Review updated");load()}};
  const del=async(id:string)=>{if(!confirm("Delete this review?"))return;const {error}=await supabase!.from("reviews").delete().eq("id",id);if(error)toast.error(error.message);else load()};
  return <Card><CardHeader className="flex flex-row items-center justify-between"><CardTitle>Review Management</CardTitle><Button variant="outline" size="sm" onClick={load}><RefreshCw className="mr-2 size-4"/>Refresh</Button></CardHeader><CardContent className="space-y-4">{rows.map(r=><div key={r.id} className="rounded-2xl border bg-card p-4"><div className="flex flex-wrap gap-4"><div className="size-20 shrink-0 overflow-hidden rounded-xl bg-muted">{(r.profile_photo_url)&&<img src={r.profile_photo_url} className="size-full object-cover"/>}</div><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><span className="font-semibold">{r.name}</span><span className="text-accent">{"★".repeat(Number(r.rating||0))}</span><span className="rounded-full bg-secondary px-2 py-1 text-xs">{r.status}</span></div><p className="mt-1 text-sm text-muted-foreground">{r.package_name} · {r.destination} · {r.travel_date}</p><p className="mt-3 text-sm">{r.text}</p><div className="mt-4 flex flex-wrap gap-2"><Button size="sm" onClick={()=>update(r.id,{status:"approved"})}>Approve</Button><Button size="sm" variant="outline" onClick={()=>update(r.id,{status:"rejected"})}>Reject</Button><Button size="sm" variant="outline" onClick={()=>update(r.id,{featured:!r.featured})}>{r.featured?"Unfeature":"Feature"}</Button><Button size="sm" variant="ghost" onClick={()=>del(r.id)}><Trash2 className="mr-1 size-4"/>Delete</Button></div></div></div></div>)}{rows.length===0&&<p className="py-10 text-center text-sm text-muted-foreground">No reviews submitted yet.</p>}</CardContent></Card>;
}

function PackagesManager() {
  const [rows,setRows]=useState<PackageRow[]>([]);
  const [editing,setEditing]=useState<Partial<PackageRow>|null>(null);
  const load=async()=>{const {data,error}=await supabase!.from("packages").select("*").order("created_at",{ascending:false}); if(error) toast.error(error.message); else setRows((data??[]) as PackageRow[])};
  useEffect(()=>{load()},[]);
  const save=async(valueOverride?:Partial<PackageRow>)=>{const current=valueOverride??editing;if(!current?.title||!current.slug){toast.error("Title and slug are required");return}
    const payload={...current, id:undefined, created_at: current.id ? undefined : new Date().toISOString()};
    delete (payload as any).id;
    const q=current.id ? supabase!.from("packages").update(payload).eq("id",current.id) : supabase!.from("packages").insert(payload);
    const {error}=await q; if(error) toast.error(error.message); else {toast.success("Package saved");setEditing(null);load();}
  };
  const del=async(id:string)=>{if(!confirm("Delete this package?"))return;const {error}=await supabase!.from("packages").delete().eq("id",id);if(error)toast.error(error.message);else load()};
  return <div className="grid gap-6 lg:grid-cols-[1fr_420px]">
    <Card><CardHeader className="flex flex-row items-center justify-between"><CardTitle>Packages</CardTitle><Button onClick={()=>setEditing({...emptyPackage})}><Plus className="mr-2 size-4"/>Add package</Button></CardHeader><CardContent className="space-y-3">
      {rows.length===0&&<p className="text-sm text-muted-foreground">No database packages yet. Add your first package.</p>}
      {rows.map(r=><div key={r.id} className="flex items-center gap-3 rounded-xl border p-3"><img src={r.images?.[0]} className="size-16 rounded-lg object-cover bg-muted" /><div className="min-w-0 flex-1"><div className="font-semibold truncate">{r.title}</div><div className="text-xs text-muted-foreground">{r.destination} · {r.price} SAR · {r.published?"Published":"Hidden"}</div></div><Button size="icon" variant="ghost" onClick={()=>setEditing(r)}><Pencil className="size-4"/></Button><Button size="icon" variant="ghost" onClick={()=>del(r.id)}><Trash2 className="size-4"/></Button></div>)}
    </CardContent></Card>
    {editing&&<PackageEditor value={editing} setValue={setEditing} onSave={save} onCancel={()=>setEditing(null)}/>}
  </div>;
}

function PackageEditor({value,setValue,onSave,onCancel}:any){
  const v=value;
  const [imageFiles,setImageFiles]=useState<File[]>([]);
  const [uploadingImages,setUploadingImages]=useState(false);
  const set=(k:string,val:any)=>setValue((x:any)=>({...x,[k]:val}));

  const uploadSelectedImages=async()=>{
    if(!imageFiles.length) return [];
    const uploaded:string[]=[];
    for(const file of imageFiles){
      const ext=file.name.split(".").pop()?.toLowerCase()||"jpg";
      const path=`${crypto.randomUUID()}.${ext}`;
      const {error}=await supabase!.storage.from("package-images").upload(path,file,{upsert:false,contentType:file.type});
      if(error) throw error;
      const {data}=supabase!.storage.from("package-images").getPublicUrl(path);
      uploaded.push(data.publicUrl);
    }
    return uploaded;
  };

  const handleSave=async()=>{
    try{
      setUploadingImages(true);
      const uploaded=await uploadSelectedImages();
      const nextValue={...v,images:[...(v.images??[]),...uploaded]};
      if(uploaded.length) setValue(nextValue);
      await onSave(nextValue);
      setImageFiles([]);
    }catch(e:any){
      toast.error(e.message||"Image upload failed");
    }finally{
      setUploadingImages(false);
    }
  };

  return <Card><CardHeader className="flex flex-row items-center justify-between"><CardTitle>{v.id?"Edit package":"New package"}</CardTitle><Button size="icon" variant="ghost" onClick={onCancel}><X className="size-4"/></Button></CardHeader>
  <CardContent className="space-y-3">
    <Input placeholder="Package title" value={v.title??""} onChange={e=>set("title",e.target.value)}/>
    <Input placeholder="URL slug (e.g. dubai-4-days)" value={v.slug??""} onChange={e=>set("slug",e.target.value)}/>
    <div className="grid grid-cols-2 gap-3"><Input placeholder="Destination" value={v.destination??""} onChange={e=>set("destination",e.target.value)}/><Input placeholder="Country" value={v.country??""} onChange={e=>set("country",e.target.value)}/></div>
    <div className="grid grid-cols-3 gap-3"><Input type="number" placeholder="Days" value={v.days??1} onChange={e=>set("days",Number(e.target.value))}/><Input type="number" placeholder="Nights" value={v.nights??0} onChange={e=>set("nights",Number(e.target.value))}/><Input type="number" placeholder="Price SAR" value={v.price??0} onChange={e=>set("price",Number(e.target.value))}/></div>
    <Input type="number" placeholder="Discount price (optional)" value={v.discount_price??""} onChange={e=>set("discount_price",e.target.value===""?null:Number(e.target.value))}/>
    <Textarea placeholder="Short description" value={v.short_description??""} onChange={e=>set("short_description",e.target.value)}/>
    <Textarea className="min-h-28" placeholder="Overview" value={v.overview??""} onChange={e=>set("overview",e.target.value)}/>
    <Textarea placeholder="Highlights — one per line" value={(v.highlights??[]).join("\n")} onChange={e=>set("highlights",e.target.value.split("\n").map((x:string)=>x.trim()).filter(Boolean))}/>

    <div className="grid gap-3 sm:grid-cols-2">
      <Textarea className="min-h-32" placeholder="Included — one item per line" value={(v.included??[]).join("\n")} onChange={e=>set("included",e.target.value.split("\n").map((x:string)=>x.trim()).filter(Boolean))}/>
      <Textarea className="min-h-32" placeholder="Excluded — one item per line" value={(v.excluded??[]).join("\n")} onChange={e=>set("excluded",e.target.value.split("\n").map((x:string)=>x.trim()).filter(Boolean))}/>
    </div>
    <Textarea className="min-h-28" placeholder="Important information — one item per line" value={(v.important_info??[]).join("\n")} onChange={e=>set("important_info",e.target.value.split("\n").map((x:string)=>x.trim()).filter(Boolean))}/>
    <Textarea className="min-h-28" placeholder="Terms & conditions — one item per line" value={(v.terms??[]).join("\n")} onChange={e=>set("terms",e.target.value.split("\n").map((x:string)=>x.trim()).filter(Boolean))}/>
    <Textarea className="min-h-28" placeholder="Cancellation policy — one item per line" value={(v.cancellation_policy??[]).join("\n")} onChange={e=>set("cancellation_policy",e.target.value.split("\n").map((x:string)=>x.trim()).filter(Boolean))}/>

    <div className="rounded-xl border p-3 space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="font-medium">Package images</p>
          <p className="text-xs text-muted-foreground">Select one or more photos. They will be uploaded to Supabase when you save.</p>
        </div>
        <label className="cursor-pointer">
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            multiple
            hidden
            onChange={e=>setImageFiles(prev=>[...prev,...Array.from(e.target.files??[])] )}
          />
          <Button type="button" variant="outline" asChild>
            <span><Upload className="mr-2 size-4"/>Choose photos</span>
          </Button>
        </label>
      </div>

      {imageFiles.length>0&&<div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {imageFiles.map((file,index)=><div key={`${file.name}-${index}`} className="relative overflow-hidden rounded-lg border">
          <img src={URL.createObjectURL(file)} className="aspect-square w-full object-cover" />
          <button type="button" onClick={()=>setImageFiles(files=>files.filter((_,i)=>i!==index))} className="absolute right-1 top-1 rounded-full bg-black/70 p-1 text-white"><X className="size-3"/></button>
        </div>)}
      </div>}

      {!!(v.images?.length)&&<div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {v.images.map((url:string,index:number)=><div key={`${url}-${index}`} className="relative overflow-hidden rounded-lg border">
          <img src={url} className="aspect-square w-full object-cover" />
          <button type="button" onClick={()=>set("images",v.images.filter((_:string,i:number)=>i!==index))} className="absolute right-1 top-1 rounded-full bg-black/70 p-1 text-white"><X className="size-3"/></button>
        </div>)}
      </div>}
    </div>

    <Textarea placeholder="Image URLs — one per line (optional)" value={(v.images??[]).join("\n")} onChange={e=>set("images",e.target.value.split("\n").map((x:string)=>x.trim()).filter(Boolean))}/>
    <Textarea placeholder="Categories — one per line" value={(v.categories??[]).join("\n")} onChange={e=>set("categories",e.target.value.split("\n").map((x:string)=>x.trim()).filter(Boolean))}/>
    <div className="flex gap-4 text-sm"><label><input type="checkbox" checked={!!v.featured} onChange={e=>set("featured",e.target.checked)}/> Featured</label><label><input type="checkbox" checked={v.published!==false} onChange={e=>set("published",e.target.checked)}/> Published</label></div>
    <div className="flex gap-2 pt-2"><Button onClick={handleSave} disabled={uploadingImages}><Check className="mr-2 size-4"/>{uploadingImages?"Uploading...":"Save"}</Button><Button variant="outline" onClick={onCancel} disabled={uploadingImages}>Cancel</Button></div>
  </CardContent></Card>
}
function GalleryManager(){
  const [rows,setRows]=useState<any[]>([]); const [uploading,setUploading]=useState(false);
  const load=async()=>{const {data,error}=await supabase!.from("gallery").select("*").order("created_at",{ascending:false});if(error)toast.error(error.message);else setRows(data??[])};
  useEffect(()=>{load()},[]);
  const upload=async(file:File)=>{setUploading(true);try{
    const ext=file.name.split(".").pop()?.toLowerCase()||"jpg"; const path=`${crypto.randomUUID()}.${ext}`;
    const {error}=await supabase!.storage.from("gallery").upload(path,file,{upsert:false,contentType:file.type}); if(error)throw error;
    const {data}=supabase!.storage.from("gallery").getPublicUrl(path);
    const {error:dbError}=await supabase!.from("gallery").insert({image:data.publicUrl,title:file.name.replace(/\.[^.]+$/,""),destination:"",category:"Tours",description:""});
    if(dbError)throw dbError; toast.success("Photo uploaded"); load();
  }catch(e:any){toast.error(e.message)}finally{setUploading(false)}};
  const del=async(r:any)=>{if(!confirm("Delete this photo?"))return; const path=r.image?.split("/storage/v1/object/public/gallery/")[1]; if(path)await supabase!.storage.from("gallery").remove([decodeURIComponent(path)]); const {error}=await supabase!.from("gallery").delete().eq("id",r.id);if(error)toast.error(error.message);else load()};
  return <Card><CardHeader className="flex flex-row items-center justify-between"><CardTitle>Gallery</CardTitle><label className="cursor-pointer"><input type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple hidden onChange={async e=>{for(const f of Array.from(e.target.files??[]))await upload(f);e.currentTarget.value=""}}/><Button asChild disabled={uploading}><span><Upload className="mr-2 size-4"/>{uploading?"Uploading...":"Upload photos"}</span></Button></label></CardHeader>
  <CardContent><div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">{rows.map(r=><div key={r.id} className="group relative overflow-hidden rounded-xl border"><img src={r.image} className="aspect-square w-full object-cover"/><button onClick={()=>del(r)} className="absolute right-2 top-2 rounded-full bg-black/70 p-2 text-white opacity-0 group-hover:opacity-100"><Trash2 className="size-4"/></button><div className="p-2 text-xs truncate">{r.title}</div></div>)}</div>{rows.length===0&&<p className="text-sm text-muted-foreground">Upload your first photo.</p>}</CardContent></Card>;
}

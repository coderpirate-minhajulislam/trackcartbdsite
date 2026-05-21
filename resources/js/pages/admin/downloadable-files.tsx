import { Head, router, useForm, usePage } from '@inertiajs/react';
import { type FormEvent, useState } from 'react';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

type DownloadableFile = {
    id: number;
    name: string;
    original_name: string;
    path: string;
    size: number;
    is_active: boolean;
    created_at: string;
};

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/admin/dashboard' },
    { title: 'Downloadable Files', href: '/admin/downloadable-files' },
];

function formatSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1048576).toFixed(2)} MB`;
}

export default function DownloadableFiles() {
    const { files } = usePage<{ files: DownloadableFile[] }>().props;
    const [deleteFileId, setDeleteFileId] = useState<number | null>(null);

    const { data, setData, post, processing, reset, errors } = useForm({
        name: '',
        file: null as File | null,
    });

    function handleSubmit(e: FormEvent) {
        e.preventDefault();
        post('/admin/downloadable-files', {
            forceFormData: true,
            onSuccess: () => reset(),
        });
    }

    function handleToggle(id: number) {
        router.post(`/admin/downloadable-files/${id}/toggle`, {}, { preserveScroll: true });
    }

    function handleDelete(id: number) {
        setDeleteFileId(id);
    }

    function confirmDelete() {
        if (deleteFileId !== null) {
            router.delete(`/admin/downloadable-files/${deleteFileId}`, {
                preserveScroll: true,
                onFinish: () => setDeleteFileId(null),
            });
        }
    }

    return (
        <>
            <Head title="Downloadable Files" />
            <div className="flex h-full flex-1 flex-col gap-6 p-4">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight">Downloadable Files</h2>
                    <p className="text-muted-foreground">Upload ZIP files for users to download from the homepage.</p>
                </div>

                {/* Upload Form */}
                <div className="rounded-xl border border-sidebar-border/70 bg-card p-6 dark:border-sidebar-border">
                    <h3 className="text-lg font-semibold mb-4">Upload New File</h3>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium mb-1">File Name</label>
                            <input
                                type="text"
                                value={data.name}
                                onChange={e => setData('name', e.target.value)}
                                placeholder="e.g. Track Cart Plugin v1.0"
                                className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-gray-700 dark:bg-gray-800"
                            />
                            {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">ZIP File (max 100MB)</label>
                            <input
                                type="file"
                                accept=".zip"
                                onChange={e => setData('file', e.target.files?.[0] ?? null)}
                                className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm file:mr-4 file:rounded-lg file:border-0 file:bg-blue-50 file:px-4 file:py-1 file:text-sm file:font-semibold file:text-blue-700 hover:file:bg-blue-100 dark:border-gray-700 dark:bg-gray-800"
                            />
                            {errors.file && <p className="text-red-500 text-xs mt-1">{errors.file}</p>}
                        </div>
                        <button
                            type="submit"
                            disabled={processing}
                            className="rounded-lg bg-blue-600 px-6 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 transition-colors"
                        >
                            {processing ? 'Uploading...' : 'Upload File'}
                        </button>
                    </form>
                </div>

                {/* Files List */}
                <div className="rounded-xl border border-sidebar-border/70 bg-card p-6 dark:border-sidebar-border">
                    <h3 className="text-lg font-semibold mb-4">Uploaded Files</h3>
                    {files.length === 0 ? (
                        <p className="text-sm text-muted-foreground">No files uploaded yet.</p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b">
                                        <th className="py-3 text-left font-semibold">Name</th>
                                        <th className="py-3 text-left font-semibold">File</th>
                                        <th className="py-3 text-center font-semibold">Size</th>
                                        <th className="py-3 text-center font-semibold">Status</th>
                                        <th className="py-3 text-center font-semibold">Download Link</th>
                                        <th className="py-3 text-right font-semibold">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {files.map(file => (
                                        <tr key={file.id} className="border-b last:border-0">
                                            <td className="py-3 font-medium">{file.name}</td>
                                            <td className="py-3 text-muted-foreground">{file.original_name}</td>
                                            <td className="py-3 text-center text-muted-foreground">{formatSize(file.size)}</td>
                                            <td className="py-3 text-center">
                                                <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-bold ${file.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                                                    {file.is_active ? 'Active' : 'Inactive'}
                                                </span>
                                            </td>
                                            <td className="py-3 text-center">
                                                <a
                                                    href={`/download/${file.id}`}
                                                    className="text-blue-600 hover:underline text-xs"
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                >
                                                    /download/{file.id}
                                                </a>
                                            </td>
                                            <td className="py-3 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <button
                                                        onClick={() => handleToggle(file.id)}
                                                        className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                                                            file.is_active
                                                                ? 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200'
                                                                : 'bg-green-100 text-green-700 hover:bg-green-200'
                                                        }`}
                                                    >
                                                        {file.is_active ? 'Deactivate' : 'Activate'}
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(file.id)}
                                                        className="rounded-lg bg-red-100 px-3 py-1 text-xs font-semibold text-red-700 hover:bg-red-200 transition-colors"
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            <AlertDialog open={deleteFileId !== null} onOpenChange={(open) => !open && setDeleteFileId(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Delete File</AlertDialogTitle>
                        <AlertDialogDescription>
                            Are you sure you want to delete this file? This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={confirmDelete}>Delete</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}

DownloadableFiles.layout = (page: React.ReactNode) => (
    <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>
);

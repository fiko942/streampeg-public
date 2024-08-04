export default {}

declare global {
    interface StorageStats {
        limit: number;
        used: number;
        usedPercentage: number;
    }

    interface StorageFile {
        alias: string;
        originalName: string;
        size: number;
        mimeType: string;
        folder: "my_drive" | "trash";
        aliasShare: string | null;
        publicAccess: boolean;
        created: number;
    }

    interface StoragePreview {
        filename: string;
        buffer: Buffer;
        mimeType: string;
    }
    
    interface StorageShareDetail {
        filename: string;
        alias: string;
        aliasShare: string | null;
        publicAccess: boolean;
    }
    
    interface StorageFileInformation {
        filename: {
            original: string;
        };
        size: number;
        uploaded: number;
        mimeType: string;
        alias: string;
        aliasShare: string | null;
        folder: 'my_drive' | "trash";
        publicAccess: boolean;
    }
}
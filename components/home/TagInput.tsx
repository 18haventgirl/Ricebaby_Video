'use client';

interface TagInputProps {
    newTagInput: string;
    duplicate: boolean;
    onNewTagInputChange: (value: string) => void;
    onAddTag: () => void;
}

export function TagInput({
    newTagInput,
    duplicate,
    onNewTagInputChange,
    onAddTag,
}: TagInputProps) {
    return (
        <div className="edit-add">
            <input
                type="text"
                value={newTagInput}
                onChange={(e) => onNewTagInputChange(e.target.value)}
                onKeyDown={(e) => !e.nativeEvent.isComposing && e.key === 'Enter' && !duplicate && onAddTag()}
                placeholder="新标签名称" aria-label="新标签名称" maxLength={30}
                className="glass-input"
            />
            <button
                onClick={onAddTag}
                disabled={duplicate || !newTagInput.trim()} className="glass-pill lens"
            >
                {duplicate ? '已存在' : '添加'}
            </button>
        </div>
    );
}

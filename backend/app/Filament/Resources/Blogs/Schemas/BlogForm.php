<?php

namespace App\Filament\Resources\Blogs\Schemas;

use App\Filament\Support\Fields;
use App\Filament\Support\Seo;
use Filament\Forms\Components\DateTimePicker;
use Filament\Forms\Components\RichEditor;
use Filament\Forms\Components\TagsInput;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Schemas\Components\Group;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;
use Illuminate\Support\Str;

class BlogForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema->columns(3)->components([
            Group::make()->columnSpan(2)->schema([
                Section::make()->schema([
                    Fields::title(),
                    Fields::slug()->helperText('Page address: /blogs/<slug>. Keep the old WordPress slug so Google rankings carry over.'),
                    RichEditor::make('content')->columnSpanFull()
                        ->fileAttachmentsDisk('public')->fileAttachmentsDirectory('uploads/blogs')->fileAttachmentsVisibility('public')
                        ->toolbarButtons([['bold', 'italic', 'underline', 'link'], ['h2', 'h3'], ['bulletList', 'orderedList', 'blockquote'], ['undo', 'redo']]),
                    Textarea::make('excerpt')->rows(3)->helperText('Shown on the blog list. Filled automatically from the content if left empty.'),
                ]),
                Seo::section(),
            ]),
            Group::make()->schema([
                Section::make('Publishing')->schema([
                    Fields::status(['draft' => 'Draft', 'published' => 'Published'], 'draft'),
                    DateTimePicker::make('published_at')->label('Publish date')->native(false),
                    Toggle::make('featured')->label('Featured blog')->helperText('Highlighted on the website blog list.'),
                    Select::make('category')->label('Category')
                        ->options(fn () => \App\Models\BlogCategory::options())
                        ->searchable()->native(false)
                        ->helperText('Manage the list in Website → Blog categories.')
                        ->createOptionForm([TextInput::make('name')->required()->maxLength(80)])
                        ->createOptionUsing(fn (array $data) => \App\Models\BlogCategory::create(['name' => $data['name']])->slug),
                    TagsInput::make('tags')->label('Tags')->placeholder('Add a tag and press Enter')
                        // Stored as [{id, name, slug}] (the WordPress shape the website reads); edited as plain names.
                        ->formatStateUsing(fn ($state) => collect($state ?? [])->map(fn ($t) => is_array($t) ? ($t['name'] ?? null) : $t)->filter()->values()->all())
                        ->dehydrateStateUsing(fn ($state, $record) => self::tags($state ?? [], $record?->tags ?? [])),
                ]),
                Section::make('Author')->schema([
                    TextInput::make('author.name')->label('Author name')->maxLength(255),
                    TextInput::make('author.url')->label('Author URL')->url()->maxLength(1024),
                ]),
                Section::make('Featured image')->schema([
                    Fields::image('featured_image', 'Image URL'),
                    TextInput::make('featured_image_meta.alt')->label('Alt text'),
                    TextInput::make('featured_image_meta.caption')->label('Caption'),
                ]),
            ]),
        ]);
    }

    /** Turns tag names into the stored [{id, name, slug}] list, keeping ids of tags that already existed. */
    public static function tags(array $names, array $existing): array
    {
        $byName = collect($existing)->filter(fn ($t) => is_array($t) && isset($t['name']))->keyBy(fn ($t) => mb_strtolower($t['name']));

        return collect($names)->map(fn ($n) => trim((string) $n))->filter()->unique(fn ($n) => mb_strtolower($n))
            ->map(fn ($n) => $byName[mb_strtolower($n)] ?? ['id' => null, 'name' => $n, 'slug' => Str::slug($n)])
            ->values()->all();
    }
}

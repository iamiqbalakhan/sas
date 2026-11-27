<?php

namespace App\Filament\Resources\Blogs\Schemas;

use App\Filament\Support\Fields;
use Filament\Forms\Components\DateTimePicker;
use Filament\Forms\Components\RichEditor;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Schemas\Components\Group;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;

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
                        ->toolbarButtons([['bold', 'italic', 'underline', 'link'], ['h2', 'h3'], ['bulletList', 'orderedList', 'blockquote'], ['undo', 'redo']]),
                    Textarea::make('excerpt')->rows(3)->helperText('Shown on the blog list. Filled automatically from the content if left empty.'),
                ]),
            ]),
            Group::make()->schema([
                Section::make('Publishing')->schema([
                    Fields::status(['draft' => 'Draft', 'published' => 'Published'], 'draft'),
                    DateTimePicker::make('published_at')->label('Publish date')->native(false),
                    TextInput::make('category')->helperText('Category slug, e.g. lab-test-at-home'),
                ]),
                Section::make('Featured image')->schema([
                    Fields::image('featured_image', 'Image URL'),
                    TextInput::make('featured_image_meta.alt')->label('Alt text'),
                ]),
                Section::make('SEO')->schema([
                    TextInput::make('seo.title')->label('SEO title')->maxLength(70),
                    Textarea::make('seo.description')->label('SEO description')->rows(3)->maxLength(320),
                    TextInput::make('seo.canonical')->label('Canonical URL')->url(),
                ])->collapsible(),
            ]),
        ]);
    }
}

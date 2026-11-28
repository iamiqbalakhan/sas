<?php

namespace App\Filament\Resources\KbArticles\Schemas;

use App\Filament\Support\Fields;
use App\Filament\Support\Seo;
use App\Models\KbCategory;
use App\Models\Service;
use Filament\Forms\Components\RichEditor;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Schemas\Components\Group;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Components\Utilities\Get;
use Filament\Schemas\Schema;
use Illuminate\Validation\Rules\Unique;

class KbArticleForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema->columns(3)->components([
            Group::make()->columnSpan(2)->schema([
                Section::make()->schema([
                    Fields::title('question')->label('Question')
                        ->helperText('Write it the way patients ask it, e.g. "Do I need to fast before a lipid profile test?"'),
                    Fields::slug('slug', unique: false)
                        ->unique(ignoreRecord: true, modifyRuleUsing: fn (Unique $rule, Get $get) => $rule->where('kb_category_id', $get('kb_category_id'))),
                    Textarea::make('answer')->label('Short answer')->required()->rows(4)->maxLength(1200)
                        ->helperText('2–4 sentences that answer the question directly. This is what Google rich results and AI assistants quote.'),
                    RichEditor::make('body')->label('Full article (optional)')
                        ->fileAttachmentsDisk('public')->fileAttachmentsDirectory('uploads/knowledge-base')->fileAttachmentsVisibility('public')
                        ->toolbarButtons([['bold', 'italic', 'link'], ['h2', 'h3'], ['bulletList', 'orderedList', 'blockquote', 'table'], ['undo', 'redo']]),
                ]),
                Seo::section(),
            ]),
            Group::make()->schema([
                Section::make('Publishing')->schema([
                    Select::make('kb_category_id')->label('Category')->required()
                        ->options(fn () => KbCategory::orderBy('display_order')->pluck('name', 'id'))
                        ->createOptionForm([TextInput::make('name')->required(), TextInput::make('slug')->required()->alphaDash()])
                        ->createOptionUsing(fn (array $data) => KbCategory::create($data)->id),
                    Fields::status(['draft' => 'Draft', 'published' => 'Published'], 'published'),
                    Toggle::make('show_on_homepage')->label('Show in the homepage FAQ'),
                    Select::make('related_service')->label('Related service')
                        ->options(fn () => Service::orderBy('display_order')->pluck('title', 'slug'))
                        ->helperText('Adds a "Book this service" link on the article.'),
                    TextInput::make('display_order')->numeric()->default(0),
                ]),
            ]),
        ]);
    }
}

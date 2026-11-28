<?php

namespace App\Filament\Resources\Pages\Schemas;

use App\Filament\Support\Fields;
use App\Filament\Support\Seo;
use App\Models\Page;
use Filament\Forms\Components\RichEditor;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Schemas\Components\Group;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;

class PageForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema->columns(3)->components([
            Group::make()->columnSpan(2)->schema([
                Section::make()->schema([
                    Fields::title(),
                    Fields::slug()->notIn(Page::RESERVED)
                        ->helperText('The page address: sashomecares.com/<slug>. e.g. privacy-policy, home-care-jumeirah'),
                    TextInput::make('subtitle')->maxLength(500),
                    RichEditor::make('content')->columnSpanFull()
                        ->fileAttachmentsDisk('public')->fileAttachmentsDirectory('uploads/pages')->fileAttachmentsVisibility('public')
                        ->toolbarButtons([['bold', 'italic', 'underline', 'link'], ['h2', 'h3'], ['bulletList', 'orderedList', 'blockquote', 'table'], ['undo', 'redo']]),
                ]),
                Seo::section(),
            ]),
            Group::make()->schema([
                Section::make('Publishing')->schema([
                    Fields::status(['draft' => 'Draft', 'published' => 'Published'], 'draft'),
                    Toggle::make('show_in_footer')->label('Link in website footer'),
                    TextInput::make('display_order')->numeric()->default(0),
                ]),
                Section::make('Hero image')->schema([Fields::image('hero_image', 'Image URL')]),
            ]),
        ]);
    }
}

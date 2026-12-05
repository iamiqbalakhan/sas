<?php

namespace App\Filament\Resources\BlogCategories;

use App\Filament\Resources\BlogCategories\Pages\ManageBlogCategories;
use App\Models\Blog;
use App\Models\BlogCategory;
use BackedEnum;
use Filament\Actions\DeleteAction;
use Filament\Actions\EditAction;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Columns\ToggleColumn;
use Filament\Tables\Table;
use UnitEnum;

/** Blog categories: the filter pills on the website's /blogs page. */
class BlogCategoryResource extends Resource
{
    protected static ?string $model = BlogCategory::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedTag;

    protected static string|UnitEnum|null $navigationGroup = 'Website';

    protected static ?int $navigationSort = 4;

    protected static ?string $modelLabel = 'Blog category';

    protected static ?string $pluralModelLabel = 'Blog categories';

    protected static ?string $recordTitleAttribute = 'name';

    public static function form(Schema $schema): Schema
    {
        return $schema->components([
            TextInput::make('name')->required()->maxLength(80)
                ->helperText('Shown on the blog page, e.g. "Home Nursing".'),
            TextInput::make('slug')->maxLength(80)->unique(ignoreRecord: true)
                ->helperText('Leave empty to make it from the name.'),
            TextInput::make('display_order')->label('Order')->numeric()->default(0),
            Toggle::make('is_active')->label('Show on website')->default(true),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->defaultSort('display_order')
            ->reorderable('display_order')
            ->columns([
                TextColumn::make('name')->searchable(),
                TextColumn::make('slug')->color('gray'),
                TextColumn::make('posts')->label('Published blogs')
                    ->state(fn (BlogCategory $r) => Blog::published()->where('category', $r->slug)->count()),
                ToggleColumn::make('is_active')->label('Show on website'),
            ])
            ->recordActions([EditAction::make(), DeleteAction::make()]);
    }

    public static function getPages(): array
    {
        return ['index' => ManageBlogCategories::route('/')];
    }
}

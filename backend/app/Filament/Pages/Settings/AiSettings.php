<?php

namespace App\Filament\Pages\Settings;

use App\Support\SiteSettings;
use BackedEnum;
use Filament\Actions\Action;
use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\TagsInput;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\Toggle;
use Filament\Schemas\Components\Grid;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;

/** Generative-engine optimisation: llms.txt content and which AI crawlers may read the site. */
class AiSettings extends SettingsPage
{
    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedSparkles;

    protected static ?string $navigationLabel = 'AI search (LLMs)';

    protected static ?string $title = 'AI search: ChatGPT, Claude, Perplexity, Gemini';

    protected static ?string $slug = 'settings/ai';

    protected static ?int $navigationSort = 2;

    protected function settingsKey(): string
    {
        return 'ai';
    }

    protected function currentValues(): array
    {
        $ai = SiteSettings::ai();
        $ai['keyFacts'] = collect($ai['keyFacts'])->map(fn ($f) => ['fact' => $f])->all();

        return $ai;
    }

    protected function beforeSave(array $data): array
    {
        $data['keyFacts'] = collect($data['keyFacts'] ?? [])->pluck('fact')->filter()->values()->all();

        return $data;
    }

    protected function extraActions(): array
    {
        $site = SiteSettings::seo()['siteUrl'];

        return [
            Action::make('preview')->label('Preview llms.txt')->color('gray')->url(url('/api/v1/public/llms.txt'), shouldOpenInNewTab: true),
            Action::make('previewFull')->label('Preview llms-full.txt')->color('gray')->url(url('/api/v1/public/llms-full.txt'), shouldOpenInNewTab: true),
        ];
    }

    public function form(Schema $schema): Schema
    {
        $crawlers = collect(SiteSettings::AI_CRAWLERS)->map(fn ($label, $bot) => Toggle::make("allowedCrawlers.{$bot}")->label("{$bot}")->helperText($label))->values()->all();

        return $schema->statePath('data')->components([
            Section::make('llms.txt')->description('A plain-text summary at /llms.txt and /llms-full.txt that AI assistants read to describe and recommend you. It is rebuilt automatically from your services, packages, knowledge base, pages and blogs.')
                ->schema([
                    Toggle::make('llmsEnabled')->label('Publish llms.txt'),
                    Textarea::make('summary')->label('Who you are (1–3 sentences)')->rows(3)->required()
                        ->helperText('Write it as a fact sheet: who, what, where, licence, availability. AI tools often quote this word for word.'),
                    Repeater::make('keyFacts')->label('Key facts')->simple(\Filament\Forms\Components\TextInput::make('fact')->required())->defaultItems(0),
                    Textarea::make('extraInstructions')->label('Extra notes for AI (optional)')->rows(3)
                        ->placeholder('e.g. Prices are in AED and include the home visit. We do not provide emergency ambulance services.'),
                    Grid::make(3)->schema([
                        Toggle::make('include.services')->label('Include services'),
                        Toggle::make('include.packages')->label('Include packages'),
                        Toggle::make('include.knowledgeBase')->label('Include knowledge base'),
                        Toggle::make('include.blogs')->label('Include blogs'),
                        Toggle::make('include.pages')->label('Include pages'),
                        Toggle::make('include.tests')->label('Include full lab test price list'),
                    ]),
                ]),
            Section::make('AI crawlers (robots.txt)')->description('Allowing these lets AI assistants read and cite your site. Turning one off blocks it in robots.txt.')
                ->schema([Grid::make(3)->schema($crawlers)]),
            Section::make('Blocked paths')->collapsed()->schema([
                TagsInput::make('disallowPaths')->label('Paths no crawler should visit')->placeholder('/api/'),
            ]),
        ]);
    }
}

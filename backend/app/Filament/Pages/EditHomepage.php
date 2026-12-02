<?php

namespace App\Filament\Pages;

use App\Filament\Support\Fields;
use App\Models\WebsiteSection;
use BackedEnum;
use Filament\Actions\Action;
use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Notifications\Notification;
use Filament\Pages\Page;
use Filament\Schemas\Components\Actions;
use Filament\Schemas\Components\EmbeddedSchema;
use Filament\Schemas\Components\Form;
use Filament\Schemas\Components\Grid;
use Filament\Schemas\Components\Tabs;
use Filament\Schemas\Components\Tabs\Tab;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use UnitEnum;

/** Edits the homepage content the website reads from /api/v1/public/website/homepage. */
class EditHomepage extends Page
{
    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedHome;

    protected static string|UnitEnum|null $navigationGroup = 'Website';

    protected static ?int $navigationSort = 0;

    protected static ?string $navigationLabel = 'Homepage';

    protected static ?string $title = 'Homepage content';

    protected static ?string $slug = 'homepage';

    public ?array $data = [];

    public function mount(): void
    {
        $this->form->fill(WebsiteSection::find('homepage')?->data ?? []);
    }

    public function form(Schema $schema): Schema
    {
        return $schema->statePath('data')->components([
            Tabs::make()->persistTabInQueryString()->tabs([
                Tab::make('Hero')->schema([
                    Grid::make(2)->schema([
                        TextInput::make('heroHeading')->label('Heading')->required(),
                        TextInput::make('heroHighlight')->label('Highlighted words'),
                    ]),
                    Textarea::make('heroDescription')->label('Description')->rows(3),
                    Fields::image('heroImage', 'Hero image'),
                    Grid::make(2)->schema([
                        TextInput::make('appointmentText')->label('Booking button text'),
                        TextInput::make('appointmentLink')->label('Booking button link'),
                        TextInput::make('whatsappText')->label('WhatsApp button text'),
                        TextInput::make('whatsappNumber')->label('WhatsApp number')->helperText('Digits only, e.g. 971547306263'),
                        TextInput::make('ctaText')->label('Call-to-action text'),
                        TextInput::make('ctaLink')->label('Call-to-action link'),
                    ]),
                    Repeater::make('trustPoints')->label('Trust points')->schema([
                        TextInput::make('text')->required(),
                        Toggle::make('isActive')->label('Show')->default(true),
                    ])->columns(2)->defaultItems(0),
                ]),
                Tab::make('Statistics')->schema([
                    Repeater::make('statistics')->hiddenLabel()->schema([
                        TextInput::make('value')->required()->placeholder('1000+'),
                        TextInput::make('label')->required()->placeholder('Patients served'),
                    ])->columns(2)->defaultItems(0),
                ]),
                Tab::make('Feature cards')->schema([
                    Repeater::make('featureCards')->hiddenLabel()->schema([
                        TextInput::make('title')->required(),
                        Textarea::make('description')->rows(2),
                        Grid::make(2)->schema([
                            TextInput::make('linkText'),
                            TextInput::make('link'),
                            TextInput::make('icon')->helperText('Lucide icon name'),
                            Select::make('theme')->options(['light' => 'Light', 'dark' => 'Dark'])->default('light'),
                        ]),
                        Fields::image('image'),
                        Toggle::make('isActive')->label('Show')->default(true),
                    ])->itemLabel(fn (array $state) => $state['title'] ?? null)->collapsible()->defaultItems(0),
                ]),
                Tab::make('FAQ section')->schema([
                    TextInput::make('faqEyebrow')->label('Small heading')->placeholder('Frequently Asked Questions'),
                    TextInput::make('faqTitle')->label('Section title')->placeholder('Everything you need to know about home healthcare.'),
                    Textarea::make('faqDescription')->label('Intro text')->rows(2),
                    \Filament\Schemas\Components\Text::make('The questions themselves come from Knowledge base articles marked "Show on homepage".'),
                ]),
                Tab::make('Badges')->schema([
                    Repeater::make('badges')->hiddenLabel()->schema([
                        TextInput::make('title')->required(),
                        TextInput::make('subtitle'),
                        TextInput::make('icon')->helperText('Lucide icon name'),
                        Toggle::make('isActive')->label('Show')->default(true),
                    ])->columns(2)->defaultItems(0),
                ]),
            ]),
        ]);
    }

    public function content(Schema $schema): Schema
    {
        return $schema->components([
            Form::make([EmbeddedSchema::make('form')])
                ->id('form')
                ->livewireSubmitHandler('save')
                ->footer([
                    Actions::make([
                        Action::make('save')->label('Save homepage')->submit('save')->keyBindings(['mod+s']),
                    ]),
                ]),
        ]);
    }

    public function save(): void
    {
        $data = $this->form->getState();

        WebsiteSection::updateOrCreate(['id' => 'homepage'], ['data' => $data]);

        Notification::make()->title('Homepage saved')->body('Visitors see the change the next time they load the page.')->success()->send();
    }
}

<?php

namespace App\Filament\Pages\Settings;

use App\Models\Setting;
use Filament\Actions\Action;
use Filament\Notifications\Notification;
use Filament\Pages\Page;
use Filament\Schemas\Components\Actions;
use Filament\Schemas\Components\EmbeddedSchema;
use Filament\Schemas\Components\Form;
use Filament\Schemas\Schema;
use UnitEnum;

/** Base for the Settings pages: loads one settings group into a form and saves it back. */
abstract class SettingsPage extends Page
{
    protected static string|UnitEnum|null $navigationGroup = 'Settings';

    public ?array $data = [];

    abstract protected function settingsKey(): string;

    abstract protected function currentValues(): array;

    public static function canAccess(): bool
    {
        return (bool) auth()->user()?->canManageBookings(); // admins and super admins
    }

    public function mount(): void
    {
        $this->form->fill($this->currentValues());
    }

    public function content(Schema $schema): Schema
    {
        return $schema->components([
            Form::make([EmbeddedSchema::make('form')])
                ->id('form')
                ->livewireSubmitHandler('save')
                ->footer([Actions::make([Action::make('save')->label('Save settings')->submit('save')->keyBindings(['mod+s']), ...$this->extraActions()])]),
        ]);
    }

    protected function extraActions(): array
    {
        return [];
    }

    protected function beforeSave(array $data): array
    {
        return $data;
    }

    public function save(): void
    {
        $data = $this->beforeSave($this->form->getState());
        Setting::put($this->settingsKey(), $data);
        Notification::make()->title('Settings saved')->success()->send();
    }
}

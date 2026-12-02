import { createElement } from 'lwc';
import StatusCard from 'c/statusCard';

describe('c-status-card', () => {
    afterEach(() => {
        while (document.body.firstChild) {
            document.body.removeChild(document.body.firstChild);
        }
    });

    it('renders default heading and status text', () => {
        const element = createElement('c-status-card', {
            is: StatusCard
        });
        document.body.appendChild(element);

        const headingEl = element.shadowRoot.querySelector('.title');
        const statusEl = element.shadowRoot.querySelector('.status');

        expect(headingEl.textContent).toBe('Pipeline Status');
        expect(statusEl.textContent).toBe('Ready');
    });

    it('updates status text when @api property changes', () => {
        const element = createElement('c-status-card', {
            is: StatusCard
        });
        element.statusTextVariable1 = 'Checks Passed';
        document.body.appendChild(element);

        const statusEl = element.shadowRoot.querySelector('.status');
        expect(statusEl.textContent).toBe('Checks Passed');
    });
});
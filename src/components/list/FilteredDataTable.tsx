import { Clear as ClearIcon } from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers';
import {
  FormControl,
  Grid,
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  type SelectChangeEvent,
  TextField,
} from '@mui/material';
import useAxios from 'axios-hooks';
import dayjs, { Dayjs } from 'dayjs';
import { deserialize } from 'jsonapi-fractal';
import { useSnackbar } from 'notistack';
import { useEffect, useMemo, useState, type ReactElement, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { DEFAULT_PAGE_SIZE } from '../../constants';
import type { PaginationInput } from '../../schemas/entities';
import Button from '../../themed/button/Button';
import DataTable, { type DataTableProps, type Order } from '../../themed/table/DataTable';
import Title from '../../themed/title/Title';
import { constructFilterObject } from '../../util';

interface FilteredDataTableProps<T, M> extends Omit<DataTableProps<T>, 'rows'> {
  title?: string;
  subtitle?: string;
  endpoint: string;
  defaultSort?: string;
  defaultOrder?: Order;
  defaultFilter?: string;
  updateControl?: number;
  actions?: (row: T, loading?: boolean) => ReactElement<any>;
  create?: () => ReactElement<any>;
  banner?: (props: BannerProps<M>) => ReactNode;
  searchable?: boolean;
  /** Controls rendered next to the search, for filters that combine with it. */
  extraFilters?: ReactNode;
  /** Request params of `extraFilters`. Memoize it: a new object refetches from the first page. */
  extraParams?: Record<string, string>;
}

interface FilterOptionsObject {
  [key: string]: string[];
}

export interface BannerProps<M> {
  meta: M;
  applyFilter: (columnId: string, value: string) => void;
}

const getFilterType = <T,>(headCell?: DataTableProps<T>['headCells'][number]) => {
  if (!headCell) {
    return 'text';
  }

  if (headCell.filterType) {
    return headCell.filterType;
  }

  if (headCell.filterOptions) {
    return 'select';
  }

  if (headCell.type === 'date') {
    return 'date';
  }

  return 'text';
};

export default function FilteredDataTable<T, M = unknown>({
  endpoint,
  headCells,
  title,
  subtitle,
  defaultSort,
  defaultOrder = 'asc',
  defaultFilter,
  updateControl,
  actions,
  create,
  banner,
  searchable = true,
  extraFilters,
  extraParams,
  ...otherDataTableProps
}: FilteredDataTableProps<T, M>) {
  const { t } = useTranslation('translation');
  const { enqueueSnackbar } = useSnackbar();

  const TypedDataTable = DataTable<T>;

  const [searchText, setSearchText] = useState('');
  const [searchSelect, setSearchSelect] = useState('');
  const [searchDate, setSearchDate] = useState<Dayjs | null>(null);
  const [selectedOption, setSelectedOption] = useState(defaultFilter || '');
  const options = headCells.filter((cell) => cell.filterable).map((cell) => ({ value: cell.id, label: cell.label }));
  const selectedHeadCell = headCells.find((cell) => cell.id === selectedOption);
  const selectedFilterType = getFilterType(selectedHeadCell);
  const selectedFilterKey = selectedHeadCell?.filterKey ?? selectedOption;
  const selectFilterKeys = useMemo(
    () =>
      headCells
        .filter((cell) => getFilterType(cell) === 'select' && cell.filterAsArray !== false)
        .map((cell) => cell.filterKey ?? cell.id),
    [headCells],
  );
  const filterOptions = useMemo(() => {
    const filterOptionsObject: FilterOptionsObject = {};

    headCells.forEach((cell) => {
      if (cell.filterOptions) {
        filterOptionsObject[cell.id] = cell.filterOptions;
      }
    });

    return filterOptionsObject;
  }, [headCells]);

  const [payload, setPayload] = useState<PaginationInput>({
    'page[number]': 1,
    'page[size]': DEFAULT_PAGE_SIZE,
    sort: defaultSort,
    order: defaultSort ? defaultOrder : undefined,
  });

  const [filter, setFilterState] = useState<{ [key: string]: string }>({});
  const goToFirstPage = () => setPayload((prev) => ({ ...prev, 'page[number]': 1 }));
  const setFilter = (newFilter: { [key: string]: string }) => {
    setFilterState(newFilter);
    goToFirstPage();
  };
  const [appliedExtraParams, setAppliedExtraParams] = useState(extraParams);
  if (appliedExtraParams !== extraParams) {
    setAppliedExtraParams(extraParams);
    goToFirstPage();
  }
  const [rows, setRows] = useState<T[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [meta, setMeta] = useState<M | null>(null);

  const [{ data, loading, error }, refetch] = useAxios({
    url: `/${endpoint}`,
    params: {
      ...payload,
      ...constructFilterObject(filter, selectFilterKeys),
      ...extraParams,
    },
  });

  useEffect(() => {
    refetch();
  }, [updateControl, refetch]);

  const handleChangePage = (newPage: number, rowsPerPage: number) => {
    setPayload((prev) => ({
      ...prev,
      'page[number]': newPage + 1,
      'page[size]': rowsPerPage,
    }));
  };

  const handleRequestSort = (property: string, sortOrder: Order) => {
    setPayload((prev) => ({
      ...prev,
      sort: property,
      order: sortOrder,
    }));
  };

  useEffect(() => {
    if (data) {
      const deserializedData = deserialize<T>(data);
      if (!deserializedData || !Array.isArray(deserializedData)) return;

      setRows(deserializedData);
      setTotalCount(data.meta.total);
      setMeta(data.meta);
    }
  }, [data]);

  const handleTextChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchText(event.target.value);
  };

  const handleSelectChange = (event: SelectChangeEvent<string>) => {
    setSelectedOption(event.target.value);
    setSearchText('');
    setSearchSelect('');
    setSearchDate(null);
  };

  const handleSelectOptionChange = (event: SelectChangeEvent<string>) => {
    setSearchSelect(event.target.value);
  };

  function handleSearch(): void {
    if (!selectedFilterKey) {
      return;
    }

    if (selectedFilterType === 'select') {
      setFilter({ [selectedFilterKey]: searchSelect });
      return;
    }

    if (selectedFilterType === 'date') {
      setFilter({ [selectedFilterKey]: searchDate ? searchDate.format('YYYY-MM-DD') : '' });
      return;
    }

    setFilter({ [selectedFilterKey]: searchText });
  }

  if (error) {
    enqueueSnackbar(error?.message || t('generalError'), {
      variant: 'error',
    });
  }

  const handleKeyPress = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter') {
      handleSearch();
    }
  };

  const applyFilter = (columnId: string, value: string) => {
    const headCell = headCells.find((cell) => cell.id === columnId);
    const filterType = getFilterType(headCell);

    setSelectedOption(columnId);
    setSearchText(filterType === 'text' ? value : '');
    setSearchSelect(filterType === 'select' ? value : '');
    setSearchDate(filterType === 'date' && value ? dayjs(value) : null);
    setFilter({ [headCell?.filterKey ?? columnId]: value });
  };

  const filterOptionLabel = (option: string) => {
    if (option === 'true') return t('yes');
    if (option === 'false') return t('no');

    // @ts-expect-error -- filter options are dynamic translation keys.
    return t(`options.${option}`) as string;
  };

  const hasFilterToClear =
    Object.values(filter).some((value) => value !== '') || !!searchText || !!searchSelect || !!searchDate;

  const handleClear = () => () => {
    setSelectedOption(defaultFilter || '');
    setSearchText('');
    setSearchSelect('');
    setSearchDate(null);
    setFilter({});
  };

  return (
    <>
      {title && <Title type="section" label={title} className={subtitle ? 'mb-0' : ''} />}
      {subtitle && <Title type="subsection" label={subtitle} />}
      {(title || subtitle) && <div className="mb-8" />}
      {searchable && (
        <Grid
          className="mb-8 "
          container
          spacing={3}
          direction="row"
          sx={{ justifyContent: 'flex-start', alignItems: 'center' }}
        >
          <Grid
            size={{
              xs: 12,
              sm: 5,
            }}
          >
            {selectedFilterType === 'text' && (
              <TextField
                fullWidth
                onKeyDown={handleKeyPress}
                label={t(`table.searchValue`)}
                variant="outlined"
                value={searchText}
                onChange={handleTextChange}
                slotProps={{
                  input: {
                    endAdornment: searchText ? (
                      <InputAdornment position="end">
                        <IconButton onClick={handleClear()}>
                          <ClearIcon />
                        </IconButton>
                      </InputAdornment>
                    ) : null,
                  },
                }}
              />
            )}
            {selectedFilterType === 'select' && (
              <FormControl fullWidth variant="outlined">
                <InputLabel id="label-attribute-search"> {t(`table.searchValue`)}</InputLabel>
                <Select
                  variant="outlined"
                  labelId="label-attribute-search"
                  value={searchSelect}
                  onChange={handleSelectOptionChange}
                  label={t(`table.searchValue`)}
                >
                  <MenuItem disabled value="">
                    {t(`table.searchValue`)}
                  </MenuItem>
                  {filterOptions[selectedOption]?.map((option, index) => (
                    <MenuItem key={`${option}-${index}`} value={option}>
                      {}
                      {filterOptionLabel(option)}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}
            {selectedFilterType === 'date' && (
              <DatePicker
                label={t(`table.searchValue`)}
                format="YYYY-MM-DD"
                value={searchDate}
                onChange={(value) => {
                  const date = value as Dayjs | null;
                  setSearchDate(date && date.isValid() ? date : null);
                }}
                slotProps={{
                  textField: {
                    fullWidth: true,
                    onKeyDown: handleKeyPress,
                    slotProps: {
                      input: {
                        endAdornment: searchDate ? (
                          <InputAdornment position="end">
                            <IconButton onClick={handleClear()}>
                              <ClearIcon />
                            </IconButton>
                          </InputAdornment>
                        ) : undefined,
                      },
                    },
                  },
                }}
              />
            )}
          </Grid>
          <Grid
            size={{
              xs: 8,
              sm: 4,
            }}
          >
            <FormControl fullWidth variant="outlined">
              <InputLabel id="label-attribute-search"> {t(`table.selectAttribute`)}</InputLabel>
              <Select
                variant="outlined"
                labelId="label-attribute-search"
                value={selectedOption}
                onChange={handleSelectChange}
                label={t(`table.selectAttribute`)}
              >
                <MenuItem disabled value="">
                  {t(`table.selectAttribute`)}
                </MenuItem>

                {options.map((option, index) => (
                  <MenuItem key={`${option.value}-${index}`} value={option.value}>
                    {}
                    {/* @ts-expect-error */}
                    {t(`columns.${option.label}`)}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid>
            <Button
              disabled={
                !selectedOption ||
                (selectedFilterType === 'select' && !searchSelect) ||
                (selectedFilterType === 'date' && !searchDate) ||
                (selectedFilterType === 'text' && !searchText)
              }
              className="text-md justify-start"
              label={t(`table.search`)}
              onClick={handleSearch}
            />
          </Grid>
          <Grid>
            <Button
              primary={false}
              disabled={!hasFilterToClear}
              className="text-md justify-start"
              label={t(`table.clear`)}
              onClick={handleClear()}
            />
          </Grid>
          {extraFilters}
          {create && <Grid>{create()}</Grid>}
        </Grid>
      )}
      {meta && banner?.({ meta, applyFilter })}
      <TypedDataTable
        {...otherDataTableProps}
        rows={rows}
        useEmptyRows
        handleRequestSort={handleRequestSort}
        headCells={headCells}
        pagination={{
          totalCount,
          page: payload['page[number]'] - 1,
          handleChangePage,
        }}
        isLoading={loading}
        actions={actions}
      />
    </>
  );
}
